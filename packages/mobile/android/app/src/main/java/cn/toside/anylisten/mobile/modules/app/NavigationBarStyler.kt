package cn.toside.anylisten.mobile.modules.app

import android.app.Activity
import android.content.Context
import android.graphics.Color
import android.os.Build
import android.view.Window
import androidx.core.view.WindowCompat
import cn.toside.anylisten.mobile.ThemePrefs
import java.util.Collections
import java.util.WeakHashMap

/**
 * Applies the app theme to the navigation bar and window background of the Activity window as well as
 * every extra (dialog / modal) window created on top of it.
 */
internal class NavigationBarStyler {
  private val extraWindows: MutableSet<Window> = Collections.newSetFromMap(WeakHashMap())

  @Volatile private var darkAppearance: Boolean? = null

  /** Stores and persists the requested appearance, then applies it to the current windows. */
  fun update(context: Context, isDark: Boolean, activity: Activity?) {
    darkAppearance = isDark
    ThemePrefs.setDark(context, isDark)
    if (activity == null || !activity.isUsable()) return
    activity.runOnUiThread {
      ThemePrefs.applyWindowBackground(activity.window, isDark)
      applyToAllWindows(activity, isDark)
    }
  }

  /** Re-applies the last stored appearance, e.g. when the Activity is resumed or attached late. */
  fun reapply(activity: Activity) {
    val isDark = darkAppearance ?: return
    if (!activity.isUsable()) return
    activity.runOnUiThread { applyToAllWindows(activity, isDark) }
  }

  fun onExtraWindowCreate(window: Window, activity: Activity?) {
    synchronized(extraWindows) { extraWindows.add(window) }
    val isDark = darkAppearance ?: currentWindowDark(activity?.window) ?: return
    apply(window, isDark)
  }

  fun onExtraWindowDestroy(window: Window) {
    synchronized(extraWindows) { extraWindows.remove(window) }
  }

  private fun Activity.isUsable(): Boolean = !isFinishing && !isDestroyed

  private fun currentWindowDark(window: Window?): Boolean? {
    val activityWindow = window ?: return null
    val controller = WindowCompat.getInsetsController(activityWindow, activityWindow.decorView)
    return !controller.isAppearanceLightNavigationBars
  }

  private fun applyToAllWindows(activity: Activity, isDark: Boolean) {
    apply(activity.window, isDark)
    val windows = synchronized(extraWindows) { extraWindows.toList() }
    for (window in windows) apply(window, isDark)
  }

  @Suppress("DEPRECATION")
  private fun apply(window: Window, isDark: Boolean) {
    try {
      val controller = WindowCompat.getInsetsController(window, window.decorView)
      // Transparent navigation bar lets the themed page background show through; disable the
      // system contrast scrim so the bar color follows the app theme on Android 10-14 too.
      controller.isAppearanceLightNavigationBars = !isDark
      window.navigationBarColor =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O || isDark) Color.TRANSPARENT
        else Color.argb(0x80, 0x1b, 0x1b, 0x1b)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        window.isNavigationBarContrastEnforced = false
      }
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        window.navigationBarDividerColor = Color.TRANSPARENT
      }
    } catch (_: Exception) {
      // Ignore window implementations that reject navigation bar appearance updates.
    }
  }
}
