package com.tomclaw.appsend.screen.settings

import android.content.Context
import android.util.Base64
import android.util.TypedValue
import android.view.Gravity
import android.view.KeyEvent
import android.widget.GridLayout
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AlertDialog
import com.google.android.material.button.MaterialButton
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import com.tomclaw.appsend.R
import java.security.MessageDigest
import java.security.SecureRandom

/**
 * ATV (Gonzo 20/12) : code parental à 4 chiffres qui protège le « Filtre de contenu »
 * (Adult, Gambling, Violence…), pour que les parents gardent ce filtre fermé aux enfants.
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

    /** Demande le code actuel. [onOk] seulement si le code est bon ; [onCancel] sinon. */
    fun verify(context: Context, onOk: () -> Unit, onCancel: () -> Unit = {}) {
        if (!isSet(context)) {
            onOk()
            return
        }
        PinPad(context, context.getString(R.string.parental_pin_enter), onCancel) { pad, pin ->
            val wait = lockedSeconds(context)
            when {
                wait > 0 -> pad.reset(context.getString(R.string.parental_pin_locked, wait))
                check(context, pin) -> { pad.dismiss(); onOk() }
                else -> {
                    val after = lockedSeconds(context)
                    pad.reset(
                        if (after > 0) context.getString(R.string.parental_pin_locked, after)
                        else context.getString(R.string.parental_pin_wrong)
                    )
                }
            }
        }.show()
    }

    /** Choix d'un nouveau code (saisi deux fois). */
    fun create(context: Context, onDone: () -> Unit, onCancel: () -> Unit = {}) {
        var first: String? = null
        PinPad(context, context.getString(R.string.parental_pin_new), onCancel) { pad, pin ->
            val chosen = first
            when {
                chosen == null -> {
                    first = pin
                    pad.reset(null, context.getString(R.string.parental_pin_confirm))
                }
                chosen == pin -> {
                    set(context, pin)
                    pad.dismiss()
                    onDone()
                }
                else -> {
                    first = null
                    pad.reset(
                        context.getString(R.string.parental_pin_mismatch),
                        context.getString(R.string.parental_pin_new)
                    )
                }
            }
        }.show()
    }

    /**
     * Clavier numérique pensé pour la télécommande : 1-9, ⌫, 0, ✕ en grille de boutons
     * (flèches + OK), et aussi les touches chiffres de la télécommande ou du clavier.
     * Le code est validé tout seul au 4e chiffre.
     */
    private class PinPad(
        private val context: Context,
        title: String,
        private val onCancel: () -> Unit,
        private val onPin: (PinPad, String) -> Unit,
    ) {
        private val digits = StringBuilder()
        private val titleView: TextView
        private val dotsView: TextView
        private val messageView: TextView
        private val dialog: AlertDialog
        private var finished = false

        init {
            val density = context.resources.displayMetrics.density
            fun dp(v: Int) = (v * density).toInt()

            val root = LinearLayout(context).apply {
                orientation = LinearLayout.VERTICAL
                gravity = Gravity.CENTER_HORIZONTAL
                setPadding(dp(24), dp(20), dp(24), dp(8))
            }
            titleView = TextView(context).apply {
                text = title
                gravity = Gravity.CENTER
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 20f)
            }
            dotsView = TextView(context).apply {
                gravity = Gravity.CENTER
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 30f)
                letterSpacing = 0.3f
                setPadding(0, dp(12), 0, dp(4))
            }
            messageView = TextView(context).apply {
                gravity = Gravity.CENTER
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
                setTextColor(0xFFE57373.toInt())
                minHeight = dp(20)
            }
            root.addView(titleView)
            root.addView(dotsView)
            root.addView(messageView)

            val grid = GridLayout(context).apply {
                columnCount = 3
                rowCount = 4
            }
            val keys = listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✕")
            var firstKey: MaterialButton? = null
            keys.forEach { key ->
                val button = MaterialButton(
                    context, null, com.google.android.material.R.attr.materialButtonOutlinedStyle
                ).apply {
                    text = key
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 22f)
                    isFocusable = true
                    isFocusableInTouchMode = false
                    insetTop = 0
                    insetBottom = 0
                    contentDescription = when (key) {
                        "⌫" -> context.getString(R.string.parental_pin_erase)
                        "✕" -> context.getString(android.R.string.cancel)
                        else -> key
                    }
                    setOnClickListener {
                        when (key) {
                            "⌫" -> erase()
                            "✕" -> cancel()
                            else -> type(key[0])
                        }
                    }
                }
                val params = GridLayout.LayoutParams().apply {
                    width = dp(80)
                    height = dp(56)
                    setMargins(dp(6), dp(6), dp(6), dp(6))
                }
                grid.addView(button, params)
                if (firstKey == null) firstKey = button
            }
            root.addView(grid)

            dialog = MaterialAlertDialogBuilder(context)
                .setView(root)
                .setOnCancelListener { cancel() }
                .create()
            dialog.setCanceledOnTouchOutside(false)
            dialog.setOnKeyListener { _, keyCode, event ->
                if (event.action != KeyEvent.ACTION_DOWN) return@setOnKeyListener false
                when (keyCode) {
                    in KeyEvent.KEYCODE_0..KeyEvent.KEYCODE_9 -> {
                        type('0' + (keyCode - KeyEvent.KEYCODE_0)); true
                    }
                    in KeyEvent.KEYCODE_NUMPAD_0..KeyEvent.KEYCODE_NUMPAD_9 -> {
                        type('0' + (keyCode - KeyEvent.KEYCODE_NUMPAD_0)); true
                    }
                    KeyEvent.KEYCODE_DEL -> { erase(); true }
                    else -> false
                }
            }
            dialog.setOnShowListener { firstKey?.requestFocus() }
            refreshDots()
        }

        fun show() = dialog.show()

        fun dismiss() {
            finished = true
            dialog.dismiss()
        }

        /** Vide la saisie, avec un message (erreur) et éventuellement un nouveau titre. */
        fun reset(message: String?, newTitle: String? = null) {
            digits.setLength(0)
            messageView.text = message.orEmpty()
            newTitle?.let { titleView.text = it }
            refreshDots()
        }

        private fun type(c: Char) {
            if (digits.length >= LENGTH) return
            digits.append(c)
            messageView.text = ""
            refreshDots()
            if (digits.length == LENGTH) onPin(this, digits.toString())
        }

        private fun erase() {
            if (digits.isNotEmpty()) digits.setLength(digits.length - 1)
            refreshDots()
        }

        private fun cancel() {
            if (finished) return
            finished = true
            dialog.dismiss()
            onCancel()
        }

        private fun refreshDots() {
            dotsView.text = (0 until LENGTH).joinToString(" ") { if (it < digits.length) "●" else "○" }
        }
    }
}
