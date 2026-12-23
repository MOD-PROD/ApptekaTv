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

    /**
     * Canaux proposés. Gonzo 21/12 : la Test (app.modprod.apptekatv.test) propose les 3 canaux ;
     * Stable ou Bêta s'installent alors À CÔTÉ (app.modprod.apptekatv). Bêta et Stable n'offrent
     * que Bêta et Stable (règle du 02/12).
     */
    fun allowed(context: Context): List<String> =
        if (installed(context) == "test") CHANNELS else listOf("stable", "beta")

    /** Canal choisi pour la recherche manuelle, ramené à un canal autorisé. */
    fun chosen(context: Context): String = get(context).let { c ->
        allowed(context).let { if (c in it) c else if ("beta" in it) "beta" else it.first() }
    }

    fun label(context: Context, channel: String): String =
        CHANNELS.indexOf(channel).takeIf { it >= 0 }?.let { context.getString(LABELS[it]) } ?: channel
}
