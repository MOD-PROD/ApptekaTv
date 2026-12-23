package com.tomclaw.appsend.screen.settings

import android.content.Context
import android.util.Base64
import java.security.MessageDigest
import java.security.SecureRandom

/**
 * ATV (Gonzo 20/12-21/12) : code parental à 4 chiffres qui protège le « Filtre de contenu »
 * (Adult, Gambling, Violence…) des Paramètres TV HTML, pour que les parents gardent ce filtre
 * fermé aux enfants. Uniquement sur la TV : l'appli du téléphone (native) n'a pas de code parental.
 * Le pavé est en HTML (app.js, PinPad) ; ici seulement le stockage, lu par le pont JS de TvWebActivity.
 *
 * Le code reste sur l'appareil (SharedPreferences privées), jamais en clair : on garde
 * un sel aléatoire et le SHA-256 de « sel + code ». Après 5 erreurs, 30 s d'attente.
 */
object ParentalPin {

    const val LENGTH = 4
    private const val PREFS = "atv_parental_pin"
    private const val KEY_SALT = "salt"
    private const val KEY_HASH = "hash"
    private const val KEY_FAILS = "fails"
    private const val KEY_LOCK_UNTIL = "lock_until"
    private const val KEY_APP_LOCKED = "app_locked"
    private const val MAX_FAILS = 5
    private const val LOCK_MS = 30_000L

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun isSet(context: Context): Boolean = prefs(context).getString(KEY_HASH, null) != null

    fun set(context: Context, pin: String) {
        val salt = ByteArray(16).also { SecureRandom().nextBytes(it) }
        val saltText = Base64.encodeToString(salt, Base64.NO_WRAP)
        prefs(context).edit()
            .putString(KEY_SALT, saltText)
            .putString(KEY_HASH, hash(saltText, pin))
            .putInt(KEY_FAILS, 0)
            .putLong(KEY_LOCK_UNTIL, 0L)
            .apply()
    }

    /** Gonzo 21/12 : « Verrouiller toute l'appli » (code demandé à l'ouverture d'Appteka TV). */
    fun isAppLocked(context: Context): Boolean = isSet(context) && prefs(context).getBoolean(KEY_APP_LOCKED, false)

    fun setAppLocked(context: Context, locked: Boolean) {
        prefs(context).edit().putBoolean(KEY_APP_LOCKED, locked && isSet(context)).apply()
    }

    /** Retire le code (et donc le verrou de l'appli). */
    fun clear(context: Context) {
        prefs(context).edit().clear().apply()
    }

    /** Secondes d'attente restantes après trop d'erreurs (0 = on peut essayer). */
    fun lockedSeconds(context: Context): Int {
        val left = prefs(context).getLong(KEY_LOCK_UNTIL, 0L) - System.currentTimeMillis()
        return if (left > 0) ((left + 999) / 1000).toInt() else 0
    }

    fun check(context: Context, pin: String): Boolean {
        val p = prefs(context)
        val salt = p.getString(KEY_SALT, null) ?: return true
        val expected = p.getString(KEY_HASH, null) ?: return true
        val ok = MessageDigest.isEqual(hash(salt, pin).toByteArray(), expected.toByteArray())
        if (ok) {
            p.edit().putInt(KEY_FAILS, 0).putLong(KEY_LOCK_UNTIL, 0L).apply()
        } else {
            val fails = p.getInt(KEY_FAILS, 0) + 1
            val edit = p.edit()
            if (fails >= MAX_FAILS) {
                edit.putInt(KEY_FAILS, 0).putLong(KEY_LOCK_UNTIL, System.currentTimeMillis() + LOCK_MS)
            } else {
                edit.putInt(KEY_FAILS, fails)
            }
            edit.apply()
        }
        return ok
    }

    private fun hash(salt: String, pin: String): String {
        val digest = MessageDigest.getInstance("SHA-256").digest((salt + ":" + pin).toByteArray())
        return Base64.encodeToString(digest, Base64.NO_WRAP)
    }
}
