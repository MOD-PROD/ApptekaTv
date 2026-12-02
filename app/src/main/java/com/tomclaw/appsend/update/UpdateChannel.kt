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

    private val LAUNCHERS = mapOf(
        "stable" to "com.tomclaw.appsend.screen.tv.TvLauncherStable",
        "beta" to "com.tomclaw.appsend.screen.tv.TvLauncherBeta",
        "test" to "com.tomclaw.appsend.screen.tv.TvLauncherTest",
    )

    /**
     * Gonzo 02/12 : active l'entrée Android TV (et donc la bannière) du canal mémorisé.
     * Appelée quand l'interface TV passe en arrière-plan : changer d'entrée pendant qu'elle est
     * affichée peut fermer l'écran sur certaines box. La nouvelle entrée est activée avant de
     * désactiver les autres pour ne jamais laisser l'appli sans tuile sur l'accueil.
     */
    fun syncTvLauncher(context: Context) {
        runCatching {
            val pm = context.packageManager
            val wanted = LAUNCHERS.getValue(get(context))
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
