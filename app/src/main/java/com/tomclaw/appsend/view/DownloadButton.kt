package com.tomclaw.appsend.view

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.os.Build
import android.os.SystemClock
import android.util.AttributeSet
import com.google.android.material.button.MaterialButton
import kotlin.math.PI
import kotlin.math.cos

/**
 * ATV: button with a down arrow blinking behind its label while [isDownloading] is set.
 * The blink follows the system clock, so it runs on smoothly when the list rebinds
 * the button at every percent of progress.
 */
class DownloadButton @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = com.google.android.material.R.attr.materialButtonStyle,
) : MaterialButton(context, attrs, defStyleAttr) {

    var isDownloading: Boolean = false
        set(value) {
            if (field == value) return
            field = value
            invalidate()
        }

    private val arrowPaint = Paint(Paint.ANTI_ALIAS_FLAG)

    // Same arrow as ic_download, without its base line, in a 14 x 13 box.
    private val arrowPath = Path().apply {
        moveTo(4f, 0f)
        lineTo(10f, 0f)
        lineTo(10f, 6f)
        lineTo(14f, 6f)
        lineTo(7f, 13f)
        lineTo(0f, 6f)
        lineTo(4f, 6f)
        close()
    }

    // The background is already drawn here and the label comes with super: the arrow lies between.
    override fun onDraw(canvas: Canvas) {
        if (isDownloading) drawArrow(canvas)
        super.onDraw(canvas)
    }

    private fun drawArrow(canvas: Canvas) {
        val animated = Build.VERSION.SDK_INT < Build.VERSION_CODES.O ||
                ValueAnimator.areAnimatorsEnabled()
        val phase = (SystemClock.uptimeMillis() % BLINK_PERIOD_MS) / BLINK_PERIOD_MS.toFloat()
        val strength = if (animated) (1f - cos(2.0 * PI * phase).toFloat()) / 2f else 0.5f

        arrowPaint.color = currentTextColor
        arrowPaint.alpha = (MAX_ARROW_ALPHA * strength).toInt()

        val scale = height * ARROW_HEIGHT_RATIO / ARROW_HEIGHT
        val checkpoint = canvas.save()
        canvas.translate(
            scrollX + (width - ARROW_WIDTH * scale) / 2f,
            scrollY + (height - ARROW_HEIGHT * scale) / 2f,
        )
        canvas.scale(scale, scale)
        canvas.drawPath(arrowPath, arrowPaint)
        canvas.restoreToCount(checkpoint)

        if (animated) postInvalidateOnAnimation()
    }

}

private const val ARROW_WIDTH = 14f
private const val ARROW_HEIGHT = 13f
private const val ARROW_HEIGHT_RATIO = 0.62f
private const val BLINK_PERIOD_MS = 1000L

// Kept under half so that the label, of the same colour, stays readable over it.
private const val MAX_ARROW_ALPHA = 120
