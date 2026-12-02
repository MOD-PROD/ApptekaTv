package com.tomclaw.appsend.screen.tv.channels

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.os.Build
import android.util.Log
import androidx.core.content.ContextCompat
import androidx.core.net.toUri
import androidx.tvprovider.media.tv.PreviewChannel
import androidx.tvprovider.media.tv.PreviewChannelHelper
import androidx.tvprovider.media.tv.PreviewProgram
import androidx.tvprovider.media.tv.TvContractCompat
import com.tomclaw.appsend.R
import com.tomclaw.appsend.appComponent
import com.tomclaw.appsend.screen.installed.InstalledInfoProviderImpl
import com.tomclaw.appsend.screen.installed.api.CheckUpdatesRequest
import com.tomclaw.appsend.screen.tv.TvWebActivity
import com.tomclaw.appsend.util.isRealTvDevice
import java.util.Locale
import java.util.concurrent.TimeUnit

/**
 * Chaînes de l'écran d'accueil Android TV (Android 8.0+) :
 *  - « Nouvelles applications » : dernières applis du store Appteka ;
 *  - « Mises à jour disponibles » : applis installées sur la TV qui ont une version plus récente.
 * Un appui sur une tuile ouvre la fiche de l'appli dans Appteka TV.
 */
object TvHomeChannels {

    private const val TAG = "TvHomeChannels"
    const val CHANNEL_NEW = "atv_new_apps"
    const val CHANNEL_UPDATES = "atv_updates"
    private const val TV_CATEGORY_ID = 37
    private const val MAX_PROGRAMS = 20
    private const val CALL_TIMEOUT_S = 30L
    private const val PREFS = "tv_channels"
    private const val KEY_BROWSABLE_ASKED = "browsable_asked"
    private const val KEY_LAST_SYNC = "last_sync"

    /** Les chaînes n'existent que sur une vraie TV Android 8.0+ équipée du fournisseur TV. */
    fun isSupported(context: Context): Boolean =
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
            context.isRealTvDevice() &&
            context.packageManager.hasSystemFeature("android.software.leanback")

    /** Met à jour les deux chaînes (appel bloquant, hors du fil principal). */
    @SuppressLint("RestrictedApi")
    fun sync(context: Context) {
        if (!isSupported(context)) return
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val helper = PreviewChannelHelper(context)
        val locale = apiLocale(context)
        val api = context.appComponent.storeApi()

        // 1) Nouvelles applications (chaîne par défaut, affichée d'office par le lanceur).
        runCatching {
            // Rubrique TV seulement (comme l'accueil d'Appteka TV).
            val apps = api.getTopList(appId = null, locale = locale, categoryId = TV_CATEGORY_ID)
                .timeout(CALL_TIMEOUT_S, TimeUnit.SECONDS).blockingGet()
                .result.files.orEmpty().take(MAX_PROGRAMS)
            val tiles = apps.map { Tile(it.appId, it.title, it.verName, it.icon) }
            val id = ensureChannel(context, helper, CHANNEL_NEW, R.string.tv_channel_new_apps, default = true)
            replacePrograms(context, helper, id, tiles)
        }.also { record(prefs, CHANNEL_NEW, it) }.onFailure { Log.w(TAG, "Nouvelles applications : échec", it) }

        // 2) Mises à jour disponibles (même logique que l'écran « Applications installées »).
        runCatching {
            val installed = InstalledInfoProviderImpl(context.packageManager).getInstalledApps()
            val certs = installed.mapNotNull { app -> app.editionKey?.let { app.packageName to it } }.toMap()
            val byPackage = installed.associateBy { it.packageName }
            val entries = api.checkUpdates(
                CheckUpdatesRequest(locale, installed.associate { it.packageName to it.verCode }, certs, com.tomclaw.appsend.dto.DeviceInfo(abis = android.os.Build.SUPPORTED_ABIS.toList(), sdk = android.os.Build.VERSION.SDK_INT))
            ).timeout(CALL_TIMEOUT_S, TimeUnit.SECONDS).blockingGet().result.entries.orEmpty()
            val tiles = entries
                .filter { e ->
                    val local = byPackage[e.packageName]
                    local != null && certs.containsKey(e.packageName) && e.verCode.toLong() > local.verCode &&
                        !isSystemApp(context, e.packageName)
                }
                .distinctBy { it.packageName }
                .take(MAX_PROGRAMS)
                .map { e ->
                    val from = byPackage[e.packageName]?.verName.orEmpty()
                    Tile(e.appId, e.title, if (from.isNotEmpty()) "$from → ${e.verName}" else e.verName, e.icon)
                }
            val id = ensureChannel(context, helper, CHANNEL_UPDATES, R.string.tv_channel_updates, default = false)
            replacePrograms(context, helper, id, tiles)
        }.also { record(prefs, CHANNEL_UPDATES, it) }.onFailure { Log.w(TAG, "Mises à jour disponibles : échec", it) }
        prefs.edit().putLong(KEY_LAST_SYNC, System.currentTimeMillis()).apply()
    }

    // Gonzo 02/12 : les applis système ne peuvent pas être mises à jour depuis Appteka TV,
    // inutile de les proposer dans la chaîne « Mises à jour disponibles ».
    private fun isSystemApp(context: Context, packageName: String): Boolean = runCatching {
        val flags = context.packageManager.getApplicationInfo(packageName, 0).flags
        (flags and (android.content.pm.ApplicationInfo.FLAG_SYSTEM or android.content.pm.ApplicationInfo.FLAG_UPDATED_SYSTEM_APP)) != 0
    }.getOrDefault(false)

    private fun record(prefs: android.content.SharedPreferences, key: String, result: Result<*>) {
        val error = result.exceptionOrNull()?.let { (it.javaClass.simpleName + " " + (it.message ?: "")).trim().take(120) }
        prefs.edit().putString("error_$key", error).apply()
    }

    /**
     * Diagnostic lisible (tuile « À propos ») : prise en charge, chaînes créées,
     * visibles ou non, nombre de tuiles, dernier rafraîchissement et dernière erreur.
     */
    fun status(context: Context): String {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return "non prises en charge (Android ${Build.VERSION.RELEASE} < 8.0)"
        if (!context.isRealTvDevice()) return "non prises en charge (pas une TV)"
        if (!context.packageManager.hasSystemFeature("android.software.leanback")) return "non prises en charge (pas de leanback)"
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val last = prefs.getLong(KEY_LAST_SYNC, 0L)
        val channels = runCatching { PreviewChannelHelper(context).allChannels }
        if (channels.isFailure) return "lecture impossible : " + channels.exceptionOrNull()?.javaClass?.simpleName
        val parts = listOf(CHANNEL_NEW to "Nouvelles", CHANNEL_UPDATES to "Mises à jour").map { (key, label) ->
            val ch = channels.getOrNull()?.firstOrNull { it.internalProviderId == key }
            val error = prefs.getString("error_$key", null)
            val base = if (ch == null) "$label : absente" else
                "$label : " + (if (ch.isBrowsable) "visible" else "masquée") + ", " + programIds(context, ch.id).size + " tuiles"
            if (error != null) "$base (erreur : $error)" else base
        }
        val time = if (last == 0L) "jamais rafraîchies" else
            "rafraîchies à " + java.text.SimpleDateFormat("HH:mm", Locale.getDefault()).format(java.util.Date(last))
        return parts.joinToString(" · ") + " · " + time
    }

    /**
     * Chaîne « Mises à jour » pas encore visible : identifiant à proposer une seule fois
     * à l'utilisateur (fenêtre système « Ajouter la chaîne à l'écran d'accueil »), sinon null.
     */
    fun pendingBrowsableRequest(context: Context): Long? {
        if (!isSupported(context)) return null
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        // Les deux chaînes : certains lanceurs (Android 9) n'affichent pas d'office la chaîne par défaut.
        // Une seule demande par chaîne créée (une chaîne recréée a un nouvel identifiant).
        val helper = PreviewChannelHelper(context)
        for (key in listOf(CHANNEL_NEW, CHANNEL_UPDATES)) {
            val channel = runCatching { findChannel(helper, key) }.getOrNull() ?: continue
            if (channel.isBrowsable) continue
            val asked = "$KEY_BROWSABLE_ASKED:${channel.id}"
            if (prefs.getBoolean(asked, false)) continue
            prefs.edit().putBoolean(asked, true).apply()
            return channel.id
        }
        return null
    }

    /** Intention d'une tuile : ouvre Appteka TV sur la fiche de l'appli. */
    fun openIntent(context: Context, appId: String): Intent =
        Intent(context, TvWebActivity::class.java)
            .setAction(ACTION_OPEN_APP)
            .putExtra(EXTRA_APP_ID, appId)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)

    const val ACTION_OPEN_APP = "app.modprod.apptekatv.action.OPEN_APP"
    const val EXTRA_APP_ID = "channel_app_id"

    private data class Tile(val appId: String, val title: String, val description: String, val icon: String?)

    private fun findChannel(helper: PreviewChannelHelper, key: String): PreviewChannel? =
        helper.allChannels.firstOrNull { it.internalProviderId == key }

    private fun ensureChannel(
        context: Context,
        helper: PreviewChannelHelper,
        key: String,
        nameRes: Int,
        default: Boolean,
    ): Long {
        val name = context.getString(nameRes)
        val existing = findChannel(helper, key)
        val builder = PreviewChannel.Builder()
            .setDisplayName(name)
            .setDescription(name)
            .setInternalProviderId(key)
            .setAppLinkIntentUri(appLink(context))
            .setLogo(channelLogo(context))
        return if (existing != null) {
            helper.updatePreviewChannel(existing.id, builder.build())
            existing.id
        } else if (default) {
            helper.publishDefaultChannel(builder.build())
        } else {
            helper.publishChannel(builder.build())
        }
    }

    private fun replacePrograms(context: Context, helper: PreviewChannelHelper, channelId: Long, tiles: List<Tile>) {
        // Les anciennes tuiles sont retirées : la chaîne reflète toujours la dernière vérification.
        programIds(context, channelId).forEach { runCatching { helper.deletePreviewProgram(it) } }
        tiles.forEachIndexed { index, tile ->
            val builder = PreviewProgram.Builder()
                .setChannelId(channelId)
                .setType(TvContractCompat.PreviewProgramColumns.TYPE_GAME)
                .setTitle(tile.title)
                .setDescription(tile.description)
                .setPosterArtAspectRatio(TvContractCompat.PreviewProgramColumns.ASPECT_RATIO_1_1)
                .setInternalProviderId(tile.appId)
                .setWeight(MAX_PROGRAMS - index)
                .setIntent(openIntent(context, tile.appId))
            // Sans image, le lanceur peut masquer la tuile : icône d'Appteka TV en secours.
            val poster = tile.icon?.takeIf { it.startsWith("http") }
                ?: "android.resource://${context.packageName}/${context.applicationInfo.icon}"
            builder.setPosterArtUri(poster.toUri())
            runCatching { helper.publishPreviewProgram(builder.build()) }
                .onFailure { Log.w(TAG, "Tuile ${tile.appId} non publiée", it) }
        }
    }

    private fun programIds(context: Context, channelId: Long): List<Long> {
        val ids = ArrayList<Long>()
        runCatching {
            context.contentResolver.query(
                TvContractCompat.buildPreviewProgramsUriForChannel(channelId),
                arrayOf(android.provider.BaseColumns._ID), null, null, null
            )?.use { cursor ->
                while (cursor.moveToNext()) ids.add(cursor.getLong(0))
            }
        }.onFailure { Log.w(TAG, "Lecture des tuiles impossible", it) }
        return ids
    }

    private fun appLink(context: Context) =
        Intent(context, TvWebActivity::class.java).toUri(Intent.URI_INTENT_SCHEME).toUri()

    private fun channelLogo(context: Context): Bitmap {
        val size = 160
        val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val drawable = ContextCompat.getDrawable(context, context.applicationInfo.icon)
        if (drawable != null) {
            drawable.setBounds(0, 0, size, size)
            drawable.draw(Canvas(bitmap))
        }
        return bitmap
    }

    /** Même langue que l'interface TV (réglage « js_lang »), sinon celle de la TV. */
    private fun apiLocale(context: Context): String =
        context.getSharedPreferences("tv_web", Context.MODE_PRIVATE).getString("js_lang", null)
            ?.takeIf { it.isNotBlank() && it != "auto" }
            ?: Locale.getDefault().language.ifBlank { "en" }
}
