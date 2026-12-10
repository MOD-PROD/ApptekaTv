package com.tomclaw.appsend.screen.tv

import android.app.Activity
import android.app.Application
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.util.Log
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import com.tomclaw.appsend.R
import com.tomclaw.appsend.screen.linktarget.LocalLinkTarget
import com.tomclaw.appsend.tvlink.TvLink
import java.lang.reflect.InvocationTargetException
import java.lang.reflect.Proxy

/**
 * ATV (Gonzo 25/11, « pertes d'association ») : le serveur de la TV ne s'arrête plus avec
 * l'écran Appteka TV. Un seul serveur par processus, toujours sur le même port :
 * - écran ouvert : les ordres passent par l'écran (HTML, fenêtres) comme avant ;
 * - écran fermé (Retour, recréation) : les ordres passent par les briques natives, et
 *   « ouvrir / installer » rouvre Appteka TV sur la fiche demandée.
 * Le serveur ne s'arrête que si Android arrête l'appli ; au retour il reprend le même port.
 */
object TvLinkKeeper {

    private const val TAG = "TvLinkKeeper"

    @Volatile
    private var attached: TvLink.Host? = null

    @Volatile
    var server: TvLink.Server? = null
        private set

    /** Ordre « ouvrir / installer » reçu écran fermé : rejoué par le prochain écran. */
    @Volatile
    private var pendingOpen: Triple<String, Boolean, String>? = null

    private lateinit var fallback: TvLink.Host

    fun attach(
        context: Context,
        host: TvLink.Host,
        confirmFiles: (String, (Boolean) -> Unit) -> Unit,
    ): TvLink.Server? = synchronized(this) {
        attached = host
        val app = context.applicationContext as Application
        appContext = app
        if (!::fallback.isInitialized) fallback = ClosedScreenHost(app)
        val current = server ?: TvLink.Server(app, proxy()).also {
            try {
                it.start()
            } catch (e: Exception) {
                Log.w(TAG, "TV link unavailable", e)
                runCatching { it.stop() }
                return null
            }
            // ATV proximité : un appareil du Wi-Fi demande à s'associer → écran du code sur la TV.
            it.onPairInvite = { device ->
                com.tomclaw.appsend.screen.linktarget.PairInvites.show(app, device, TvWebActivity::class.java)
            }
            server = it
            // ATV arrière-plan (Gonzo « 1 et 2 ») : la TV reste joignable écran fermé.
            com.tomclaw.appsend.tvlink.LinkTargetService.start(app)
        }
        current.confirmFiles = confirmFiles
        // Association sans code : OK sur la TV, même si l'écran Appteka TV n'est pas devant.
        current.confirmPairRequest = ::confirmPairRequest
        current.pairRequestAvailable = ::canAskPairRequest
        current
    }

    /** L'écran se ferme : le serveur continue, sans fenêtres (accès fichiers refusé). */
    fun detach(host: TvLink.Host) = synchronized(this) {
        if (attached === host) {
            attached = null
            server?.confirmFiles = null
        }
    }

    // ------------------------------------------------ Association sans code (Gonzo 10/12)
    //
    // Bug : le téléphone affichait « Acceptez sur l'appareil » mais rien n'apparaissait sur la
    // TV. La question était posée dans l'écran Appteka TV même quand il était caché (touche
    // Accueil, autre appli ou écran natif par-dessus) : fenêtre invisible, refus au bout de 30 s.
    // Maintenant : question dans l'écran Appteka visible ; sinon Appteka TV revient devant et la
    // pose dès qu'il est affiché. Android 10+ interdit de revenir devant depuis l'arrière-plan :
    // la TV répond alors « unavailable » et le téléphone passe à l'association par code.

    private val main = Handler(Looper.getMainLooper())

    @Volatile
    private var appContext: Application? = null
    private const val PAIR_DIALOG_MS = 30_000L

    /** Demande reçue appli cachée : posée par le prochain écran Appteka TV affiché. */
    private var pendingPair: Triple<String, (Boolean) -> Unit, Long>? = null

    private fun canAskPairRequest(): Boolean =
        Build.VERSION.SDK_INT < 29 || LocalLinkTarget.currentActivity() != null

    /** Appelé sur le fil principal par le serveur. */
    private fun confirmPairRequest(device: String, answer: (Boolean) -> Unit) {
        val visible = LocalLinkTarget.currentActivity()
        if (visible != null) return showPairDialog(visible, device, answer)
        val app = appContext ?: return answer(false)
        pendingPair = Triple(device, answer, SystemClock.elapsedRealtime())
        val intent = Intent(app, TvWebActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
        if (runCatching { app.startActivity(intent) }.isFailure) {
            pendingPair = null
            answer(false)
        }
    }

    /** Écran Appteka TV affiché : pose la question reçue pendant qu'il était caché. */
    fun showPendingPairRequest(activity: Activity) {
        val (device, answer, at) = pendingPair ?: return
        pendingPair = null
        if (SystemClock.elapsedRealtime() - at > PAIR_DIALOG_MS) return answer(false)
        showPairDialog(activity, device, answer)
    }

    /** Le focus est sur Accepter : un appui sur OK de la télécommande suffit. */
    private fun showPairDialog(activity: Activity, device: String, answer: (Boolean) -> Unit) {
        if (activity.isFinishing || activity.isDestroyed) return answer(false)
        val dialog = runCatching {
            MaterialAlertDialogBuilder(activity)
                .setTitle(R.string.tv_pair_confirm_title)
                .setMessage(activity.getString(R.string.tv_pair_confirm_message, device))
                .setCancelable(true)
                .setPositiveButton(R.string.tv_pair_confirm_accept) { _, _ -> answer(true) }
                .setNegativeButton(R.string.tv_pair_confirm_refuse) { _, _ -> answer(false) }
                .setOnDismissListener { answer(false) } // une 2e réponse est ignorée par le serveur
                .show()
        }.getOrElse { return answer(false) }
        dialog.getButton(android.content.DialogInterface.BUTTON_POSITIVE)?.requestFocus()
        main.postDelayed({ if (dialog.isShowing) runCatching { dialog.dismiss() } }, PAIR_DIALOG_MS)
    }

    fun takePendingOpen(): Triple<String, Boolean, String>? = pendingOpen.also { pendingOpen = null }

    /**
     * ATV arrière-plan : démarre le serveur s'il n'existe pas, avec l'hôte de repli
     * (écran fermé). Idempotent.
     */
    fun ensureStarted(context: Context): TvLink.Server? = synchronized(this) {
        val app = context.applicationContext as Application
        if (!::fallback.isInitialized) fallback = ClosedScreenHost(app)
        server ?: attach(app, fallback, confirmFiles = { _, answer -> answer(false) })
    }

    private fun proxy(): TvLink.Host = Proxy.newProxyInstance(
        TvLink.Host::class.java.classLoader,
        arrayOf(TvLink.Host::class.java),
    ) { _, method, args ->
        val target = attached ?: fallback
        try {
            method.invoke(target, *(args ?: emptyArray()))
        } catch (e: InvocationTargetException) {
            throw e.targetException
        }
    } as TvLink.Host

    private class ClosedScreenHost(app: Application) : LocalLinkTarget.NativeHost(app) {
        override fun onOpen(appId: String, install: Boolean, device: String) {
            pendingOpen = Triple(appId, install, device)
            val intent = Intent(context, TvWebActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            runCatching { context.startActivity(intent) }
        }
    }
}
