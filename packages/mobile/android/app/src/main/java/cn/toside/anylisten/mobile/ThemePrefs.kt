package cn.toside.anylisten.mobile

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.view.Window

/** Persists the last applied app theme mode so the next launch can avoid a mismatched launch background. */
object ThemePrefs {
  private const val PREFS_NAME = "app_theme"
  private const val KEY_DARK = "dark_theme"

  private fun prefs(context: Context) = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

  fun isDark(context: Context): Boolean = prefs(context).getBoolean(KEY_DARK, false)

  fun setDark(context: Context, isDark: Boolean) {
    prefs(context).edit().putBoolean(KEY_DARK, isDark).apply()
  }

  fun applyWindowBackground(window: Window, isDark: Boolean) {
    try {
      window.setBackgroundDrawable(ColorDrawable(if (isDark) Color.BLACK else Color.WHITE))
    } catch (_: Exception) {
      // Ignore window implementations that reject background updates.
    }
  }
}
