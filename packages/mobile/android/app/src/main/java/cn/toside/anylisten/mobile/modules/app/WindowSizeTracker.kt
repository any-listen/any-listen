package cn.toside.anylisten.mobile.modules.app

import android.util.DisplayMetrics
import androidx.window.layout.WindowMetricsCalculator
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap

/** Reads the window metrics and reports `AppWindowSize` whenever they change. */
internal class WindowSizeTracker(
  private val context: ReactApplicationContext,
  private val emitSize: (WritableMap) -> Unit,
) {
  private data class WindowSize(
    val width: Int,
    val height: Int,
    val rawWidth: Int,
    val rawHeight: Int,
    val scale: Float,
  )

  private val windowMetricsCalculator by lazy { WindowMetricsCalculator.getOrCreate() }

  @Volatile private var lastSize: WindowSize? = readWindowSize()

  fun snapshot(): WritableMap = toMap(readWindowSize())

  fun emitIfChanged() {
    val size = readWindowSize()
    if (size == lastSize) return
    lastSize = size
    emitSize(toMap(size))
  }

  private fun readWindowSize(): WindowSize {
    val metrics: DisplayMetrics = context.resources.displayMetrics
    val raw = readRawWindowSize()
    return WindowSize(metrics.widthPixels, metrics.heightPixels, raw.first, raw.second, metrics.density)
  }

  private fun readRawWindowSize(): Pair<Int, Int> {
    val activity = context.currentActivity ?: return displayMetricsSize()
    // Resources.displayMetrics excludes system bars on Android 14 and below even in edge-to-edge mode,
    // so page backgrounds need the full window bounds to cover the navigation bar (issue #620).
    // Window bounds include the system bar areas under edge-to-edge and stay stable when the IME opens.
    val bounds = runCatching { windowMetricsCalculator.computeCurrentWindowMetrics(activity).bounds }.getOrNull()
    if (bounds == null || bounds.width() <= 0 || bounds.height() <= 0) return displayMetricsSize()
    return bounds.width() to bounds.height()
  }

  private fun displayMetricsSize(): Pair<Int, Int> {
    val metrics = context.resources.displayMetrics
    return metrics.widthPixels to metrics.heightPixels
  }

  private fun toMap(size: WindowSize): WritableMap = Arguments.createMap().apply {
    putDouble("width", size.width.toDouble())
    putDouble("height", size.height.toDouble())
    putDouble("rawWidth", size.rawWidth.toDouble())
    putDouble("rawHeight", size.rawHeight.toDouble())
    putDouble("scale", size.scale.toDouble())
  }
}
