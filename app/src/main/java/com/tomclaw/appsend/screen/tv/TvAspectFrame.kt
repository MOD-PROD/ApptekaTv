package com.tomclaw.appsend.screen.tv

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.TextView
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

/**
 * ATV (Gonzo 03/12) : affichage TV forcé sur un téléphone/tablette.
 * L'interface TV est posée dans un cadre au format 16/9, centré sur fond noir,
 * comme un vrai écran de TV : largeur maximale disponible, hauteur = largeur × 9/16
 * (ou l'inverse si la hauteur limite). Les barres système ne recouvrent plus l'interface.
 * Le bouton ✕ en haut à droite du cadre ramène au mode normal (Appteka du téléphone).
 */
@SuppressLint("ViewConstructor")
class TvAspectFrame(
    context: Context,
    private val content: View,
    onClose: () -> Unit,
) : ViewGroup(context) {

    private val density = resources.displayMetrics.density
    private val bezel = (BEZEL_DP * density).toInt()
    private val margin = (MARGIN_DP * density).toInt()
    private val frame = FrameLayout(context).apply {
        background = GradientDrawable().apply {
            setColor(BEZEL_COLOR)
            cornerRadius = RADIUS_DP * density
            setStroke((1 * density).toInt().coerceAtLeast(1), EDGE_COLOR)
        }
        setPadding(bezel, bezel, bezel, bezel)
        addView(content, FrameLayout.LayoutParams(MATCH, MATCH))
    }

    /** Bouton ✕ en haut à droite du cadre : quitte l'affichage TV forcé (retour au mode normal). */
    private val closeButton = TextView(context).apply {
        text = "\u2715"
        setTextColor(0xffffffff.toInt())
        setTextSize(TypedValue.COMPLEX_UNIT_DIP, 15f)
        gravity = Gravity.CENTER
        isFocusable = false
        contentDescription = "Fermer l'affichage TV"
        background = GradientDrawable().apply {
            shape = GradientDrawable.OVAL
            setColor(0xffd32f2f.toInt())
            setStroke((2 * density).toInt(), 0xff000000.toInt())
        }
        elevation = 4 * density
        setOnClickListener { onClose() }
    }
    private val closeSize = (CLOSE_DP * density).toInt()

    init {
        setBackgroundColor(0xff000000.toInt())
        addView(frame)
        addView(closeButton)
        ViewCompat.setOnApplyWindowInsetsListener(this) { v, insets ->
            val bars = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }
    }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val w = MeasureSpec.getSize(widthMeasureSpec)
        val h = MeasureSpec.getSize(heightMeasureSpec)
        setMeasuredDimension(w, h)
        val availW = (w - paddingLeft - paddingRight - 2 * margin).coerceAtLeast(0)
        val availH = (h - paddingTop - paddingBottom - 2 * margin).coerceAtLeast(0)
        // Le cadre (bordure comprise) garde la zone intérieure en 16/9 exact.
        val innerMaxW = (availW - 2 * bezel).coerceAtLeast(0)
        val innerMaxH = (availH - 2 * bezel).coerceAtLeast(0)
        var innerW = innerMaxW
        var innerH = innerW * 9 / 16
        if (innerH > innerMaxH) {
            innerH = innerMaxH
            innerW = innerH * 16 / 9
        }
        frame.measure(
            MeasureSpec.makeMeasureSpec(innerW + 2 * bezel, MeasureSpec.EXACTLY),
            MeasureSpec.makeMeasureSpec(innerH + 2 * bezel, MeasureSpec.EXACTLY)
        )
        val closeSpec = MeasureSpec.makeMeasureSpec(closeSize, MeasureSpec.EXACTLY)
        closeButton.measure(closeSpec, closeSpec)
    }

    override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) {
        val areaW = r - l - paddingLeft - paddingRight
        val areaH = b - t - paddingTop - paddingBottom
        val left = paddingLeft + (areaW - frame.measuredWidth) / 2
        val top = paddingTop + (areaH - frame.measuredHeight) / 2
        frame.layout(left, top, left + frame.measuredWidth, top + frame.measuredHeight)
        // Centré sur le coin haut droit du cadre, sans sortir de la zone visible.
        val right = left + frame.measuredWidth
        val cl = (right - closeSize / 2).coerceAtMost(r - l - paddingRight - closeSize)
        val ct = (top - closeSize / 2).coerceAtLeast(paddingTop)
        closeButton.layout(cl, ct, cl + closeSize, ct + closeSize)
    }

    private companion object {
        const val MATCH = ViewGroup.LayoutParams.MATCH_PARENT
        const val BEZEL_DP = 6f
        const val MARGIN_DP = 16f
        const val RADIUS_DP = 8f
        const val CLOSE_DP = 28f
        const val BEZEL_COLOR = 0xff1b1b1f.toInt()
        const val EDGE_COLOR = 0xff5a5a62.toInt()
    }
}
