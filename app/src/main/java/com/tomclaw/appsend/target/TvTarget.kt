package com.tomclaw.appsend.target

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import com.tomclaw.appsend.tvlink.TvLink
import com.tomclaw.appsend.tvlink.TvLinkSender
import org.json.JSONObject

/**
 * ATV-03 : cible choisie par l'icône 📱/📺 de l'écran Store, partagée par les
 * écrans natifs du téléphone (fiche d'appli…) et mémorisée de façon chiffrée.
 * `null` = « Ce téléphone ».
 */
object TvTarget {
    private const val PREFS = "tv_target_v2"
    private const val KEY = "current"
    /** ATV : dernière TV choisie, gardée en mode 📱 pour « Send to <TV> ». */
    private const val KEY_LAST = "last"
    /** ATV (Gonzo 25/11) : tous les appareils associés (TV, tablette, téléphone…), une icône à la fois. */
    private const val KEY_KNOWN = "known"

    @Volatile
    private var cached: TvLinkSender.Connection? = null

    @Volatile
    private var loaded = false

    fun current(context: Context): TvLinkSender.Connection? {
        if (!loaded) synchronized(this) {
            if (!loaded) {
                cached = runCatching { read(context) }.getOrNull()
                loaded = true
            }
        }
        return cached
    }

    @Synchronized
    fun select(context: Context, connection: TvLinkSender.Connection?) {
        cached = connection
        loaded = true
        runCatching {
            val editor = preferences(context).edit()
            if (connection == null) editor.remove(KEY) else editor.putString(KEY, encode(connection))
            if (connection != null) {
                editor.putString(KEY_LAST, encode(connection))
                editor.putString(KEY_KNOWN, encodeAll(knownList(context).filter { !sameDevice(it, connection) } + connection))
            }
            editor.apply()
        }
    }

    /**
     * Gonzo 30/11 : appareil associé depuis le gestionnaire de fichiers de la TV. Il rejoint la
     * liste des appareils (et devient le dernier, pour « Envoyer vers ») sans changer la cible
     * actuelle : la TV reste « cet appareil ».
     */
    @Synchronized
    fun remember(context: Context, connection: TvLinkSender.Connection) {
        runCatching {
            preferences(context).edit()
                .putString(KEY_LAST, encode(connection))
                .putString(KEY_KNOWN, encodeAll(knownList(context).filter { !sameDevice(it, connection) } + connection))
                .apply()
        }
    }

    /** TV associée la plus récente (même revenu sur « Ce téléphone »), ou null. */
    fun last(context: Context): TvLinkSender.Connection? =
        current(context) ?: runCatching { read(context, KEY_LAST) }.getOrNull()

    /**
     * La TV a refusé le jeton : on l'oublie aussi pour « Send to <TV> » et la liste des appareils.
     * [which] = l'appareil refusé (par défaut la cible actuelle, sinon la dernière).
     */
    @Synchronized
    fun forget(context: Context, which: TvLinkSender.Connection? = null) {
        val gone = (which ?: last(context))?.address?.tv ?: return select(context, null)
        if (current(context)?.address?.tv == gone) select(context, null)
        runCatching {
            val editor = preferences(context).edit()
            if (runCatching { read(context, KEY_LAST) }.getOrNull()?.address?.tv == gone) editor.remove(KEY_LAST)
            editor.putString(KEY_KNOWN, encodeAll(knownList(context).filter { it.address.tv != gone }))
            editor.apply()
        }
    }

    /** ATV (Gonzo 25/11) : l'appareil [tv] a changé d'adresse ; mise à jour de toutes les copies. */
    @Synchronized
    fun relocate(context: Context, tv: String, host: String, port: Int) {
        fun moved(c: TvLinkSender.Connection) =
            if (c.address.tv == tv) TvLinkSender.Connection(c.address.copy(host = host, port = port), c.token, c.name) else c
        current(context)?.takeIf { it.address.tv == tv }?.let { cached = moved(it) }
        runCatching {
            val prefs = preferences(context)
            val editor = prefs.edit()
            for (key in listOf(KEY, KEY_LAST)) {
                val c = runCatching { read(context, key) }.getOrNull() ?: continue
                if (c.address.tv == tv) editor.putString(key, encode(moved(c)))
            }
            editor.putString(KEY_KNOWN, encodeAll(knownList(context).map { moved(it) }))
            editor.apply()
        }
    }

    /** Appareils associés mémorisés (le plus récent en dernier), pour l'appui long sur l'icône. */
    fun known(context: Context): List<TvLinkSender.Connection> {
        val list = knownList(context)
        // Association faite avant cette version : seule la dernière TV était gardée.
        val last = runCatching { read(context, KEY_LAST) }.getOrNull()
        val all = if (last != null && list.none { it.address.tv == last.address.tv }) listOf(last) + list else list
        // Gonzo 03/12 : un appareil réinstallé (ou aux données effacées) revient avec un nouvel
        // identifiant à la même adresse ; l'ancienne entrée, morte, faisait un doublon. On garde la plus récente.
        return all.asReversed().distinctBy { "${it.address.host}:${it.address.port}" }.asReversed()
    }

    /** Même appareil : même identifiant, ou même adresse (l'ancienne entrée est périmée). */
    private fun sameDevice(a: TvLinkSender.Connection, b: TvLinkSender.Connection) =
        a.address.tv == b.address.tv || (a.address.host == b.address.host && a.address.port == b.address.port)

    private fun knownList(context: Context): List<TvLinkSender.Connection> = runCatching {
        val array = org.json.JSONArray(preferences(context).getString(KEY_KNOWN, null) ?: return emptyList())
        (0 until array.length()).mapNotNull { runCatching { decode(array.getString(it)) }.getOrNull() }
    }.getOrDefault(emptyList())

    private fun encodeAll(list: List<TvLinkSender.Connection>): String =
        org.json.JSONArray(list.takeLast(MAX_KNOWN).map { encode(it) }).toString()

    private const val MAX_KNOWN = 10

    private fun read(context: Context, key: String = KEY): TvLinkSender.Connection? {
        val raw = preferences(context).getString(key, null) ?: return null
        return decode(raw)
    }

    private fun decode(raw: String): TvLinkSender.Connection {
        val json = JSONObject(raw)
        val address = TvLink.Pairing(
            host = json.getString("host"),
            port = json.getInt("port"),
            tv = json.getString("tv"),
            secret = "",
            pin = json.getString("pin"),
        )
        val token = json.getString("token")
        require(token.matches(Regex("[0-9a-f]{64}")) && address.pin.matches(Regex("[0-9a-f]{64}")))
        return TvLinkSender.Connection(address, token, json.optString("name", "Appteka TV"))
    }

    private fun encode(connection: TvLinkSender.Connection): String = JSONObject()
        .put("host", connection.address.host)
        .put("port", connection.address.port)
        .put("tv", connection.address.tv)
        .put("pin", connection.address.pin)
        .put("token", connection.token)
        .put("name", connection.name)
        .toString()

    @Suppress("DEPRECATION")
    private fun preferences(context: Context) = EncryptedSharedPreferences.create(
        context.applicationContext,
        PREFS,
        MasterKey.Builder(context.applicationContext).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build(),
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
    )
}
