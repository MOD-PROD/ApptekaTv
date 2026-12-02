package com.tomclaw.appsend.update

import android.content.Context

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

    // Gonzo 02/12 : canal de la VERSION INSTALLÉE (couleur de la tuile À propos, bannière, mise à
    // jour automatique au démarrage). Il est fixé à la compilation : la CI compile la Test en
    // « test » et recompile Beta et Stable au même commit avec leur canal (-PatvChannel).
    fun installed(@Suppress("UNUSED_PARAMETER") context: Context): String? =
        com.tomclaw.appsend.BuildConfig.ATV_CHANNEL.takeIf { it in CHANNELS }

    /** Gardé pour les appelants existants : le canal est connu sans réseau. */
    fun resolveInstalled(context: Context): String? = installed(context)

    /** Canaux proposés : Test est réservé aux versions Test (develop) ; Bêta et Stable n'offrent que Bêta et Stable. */
    fun allowed(context: Context): List<String> =
        if (installed(context).let { it == "beta" || it == "stable" }) listOf("stable", "beta") else CHANNELS

    /** Canal choisi pour la recherche manuelle, ramené à un canal autorisé (Test → Bêta hors version Test). */
    fun chosen(context: Context): String = get(context).let { if (it in allowed(context)) it else "beta" }

    fun label(context: Context, channel: String): String =
        CHANNELS.indexOf(channel).takeIf { it >= 0 }?.let { context.getString(LABELS[it]) } ?: channel
}
