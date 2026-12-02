package com.tomclaw.appsend.update

import android.content.ComponentName
import android.content.Context
import android.content.pm.PackageManager
import android.util.Log

/** ATV: canal de mise à jour choisi sur le téléphone (stable, beta ou test), mémorisé. */
object UpdateChannel {
    private const val PREFS = "self_update"
    private const val KEY = "channel"
    val CHANNELS = listOf("stable", "beta", "test")
    private val LABELS = listOf(com.tomclaw.appsend.R.string.atv_channel_stable, com.tomclaw.appsend.R.string.atv_channel_beta, com.tomclaw.appsend.R.string.atv_channel_test)

    fun labels(context: Context): List<String> = LABELS.map(context::getString)

    fun get(context: Context): String =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null)
            ?.takeIf { it in CHANNELS } ?: "stable"

    fun set(context: Context, channel: String) {
        require(channel in CHANNELS)
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, channel).apply()
    }

    // Gonzo 02/12 : canal de la VERSION INSTALLÉE (couleur de la tuile À propos, mise à jour
    // automatique au démarrage). Le même APK est promu Test → Bêta → Stable sans recompilation :
    // le canal se déduit donc des releases GitHub qui portent ce versionCode
    // (v<code> = Stable, v<code>-beta = Bêta, v<code>-test = Test ; aucune = build de dev = Test).
    private const val KEY_INSTALLED = "installed_channel"
    private const val RELEASES = "https://github.com/MOD-PROD/ApptekaTv/releases/download/"

    private fun versionCode(): Long = com.tomclaw.appsend.BuildConfig.VERSION_CODE.toLong()

    /** Canal de la version installée tel que mémorisé (null tant qu'il n'a pas été déterminé). */
    fun installed(context: Context): String? {
        if (com.tomclaw.appsend.BuildConfig.DEBUG) return "test"
        val saved = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY_INSTALLED, null) ?: return null
        val code = saved.substringBefore(':').toLongOrNull()
        val channel = saved.substringAfter(':')
        return channel.takeIf { code == versionCode() && it in CHANNELS }
    }

    /** Bloquant (réseau) : interroge les releases GitHub et mémorise le résultat. Null si hors ligne. */
    fun resolveInstalled(context: Context): String? {
        if (com.tomclaw.appsend.BuildConfig.DEBUG) return "test"
        val client = okhttp3.OkHttpClient.Builder()
            .connectTimeout(10, java.util.concurrent.TimeUnit.SECONDS)
            .readTimeout(10, java.util.concurrent.TimeUnit.SECONDS)
            .followRedirects(false).followSslRedirects(false)
            .build()
        val code = versionCode()
        fun exists(tag: String): Boolean? = runCatching {
            client.newCall(okhttp3.Request.Builder().url("$RELEASES$tag/update.json").head().build()).execute().use { r ->
                when {
                    r.code == 404 -> false
                    r.isSuccessful || r.isRedirect -> true
                    else -> null
                }
            }
        }.getOrNull()
        val found = when (exists("v$code")) {
            true -> "stable"
            null -> return installed(context)
            false -> when (exists("v$code-beta")) {
                true -> "beta"
                null -> return installed(context)
                false -> "test"   // publiée en Test, ou build de dev jamais publiée
            }
        }
        val changed = installed(context) != found
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY_INSTALLED, "$code:$found").commit()
        if (changed) syncTvLauncher(context)   // bannière Android TV du bon canal dès qu'il est connu
        return found
    }

    /** Canaux proposés : Test est réservé aux versions Test (develop) ; Bêta et Stable n'offrent que Bêta et Stable. */
    fun allowed(context: Context): List<String> =
        if (installed(context).let { it == "beta" || it == "stable" }) listOf("stable", "beta") else CHANNELS

    /** Canal choisi pour la recherche manuelle, ramené à un canal autorisé (Test → Bêta hors version Test). */
    fun chosen(context: Context): String = get(context).let { if (it in allowed(context)) it else "beta" }

    private val LAUNCHERS = mapOf(
        "stable" to "com.tomclaw.appsend.screen.tv.TvLauncherStable",
        "beta" to "com.tomclaw.appsend.screen.tv.TvLauncherBeta",
        "test" to "com.tomclaw.appsend.screen.tv.TvLauncherTest",
    )

    /**
     * Gonzo 02/12 : active l'entrée Android TV (et donc la bannière) du canal de la version
     * installée (à défaut, du canal choisi), comme l'accent « Selon le canal ».
     * Appelée quand l'interface TV passe en arrière-plan : changer d'entrée pendant qu'elle est
     * affichée peut fermer l'écran sur certaines box. La nouvelle entrée est activée avant de
     * désactiver les autres pour ne jamais laisser l'appli sans tuile sur l'accueil.
     */
    fun syncTvLauncher(context: Context) {
        runCatching {
            val pm = context.packageManager
            val wanted = LAUNCHERS.getValue(installed(context) ?: get(context))
            fun isOn(name: String): Boolean =
                when (pm.getComponentEnabledSetting(ComponentName(context.packageName, name))) {
                    PackageManager.COMPONENT_ENABLED_STATE_ENABLED -> true
                    PackageManager.COMPONENT_ENABLED_STATE_DEFAULT -> name == LAUNCHERS.getValue("stable")
                    else -> false
                }
            for (name in listOf(wanted) + LAUNCHERS.values.filter { it != wanted }) {
                val on = name == wanted
                if (isOn(name) != on) {
                    pm.setComponentEnabledSetting(
                        ComponentName(context.packageName, name),
                        if (on) PackageManager.COMPONENT_ENABLED_STATE_ENABLED else PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                        PackageManager.DONT_KILL_APP)
                }
            }
        }.onFailure { Log.w("UpdateChannel", "launcher", it) }
    }

    fun label(context: Context, channel: String): String =
        CHANNELS.indexOf(channel).takeIf { it >= 0 }?.let { context.getString(LABELS[it]) } ?: channel
}
