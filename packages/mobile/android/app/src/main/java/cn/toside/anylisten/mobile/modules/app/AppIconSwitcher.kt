package cn.toside.anylisten.mobile.modules.app

import android.content.ComponentName
import android.content.Context
import android.content.pm.PackageManager

/** Switches the launcher icon by toggling the `<activity-alias>` entries declared in the manifest. */
internal object AppIconSwitcher {
  private data class AppIconEntry(val alias: String, val enabledByDefault: Boolean)

  private val APP_ICON_ALIASES =
    mapOf(
      "default" to AppIconEntry("MainActivityDefault", false),
      "dark" to AppIconEntry("MainActivityDark", false),
      "blue" to AppIconEntry("MainActivityBlue", true),
      "new_year" to AppIconEntry("MainActivityNewYear", false),
    )

  fun apply(context: Context, icon: String) {
    val target = APP_ICON_ALIASES[icon] ?: throw IllegalArgumentException("Unsupported app icon: $icon")
    val packageManager = context.packageManager
    val packageName = context.packageName
    val aliasStatesMatch =
      APP_ICON_ALIASES.all { (name, entry) ->
        isAliasEnabled(packageManager, packageName, entry) == (name == icon)
      }
    // Skip the redundant package component updates when the requested icon is already active.
    if (aliasStatesMatch) return

    // Enable the selected alias first so the launcher always has an entry to show.
    setAliasEnabled(packageManager, packageName, target, true)
    APP_ICON_ALIASES.forEach { (name, entry) ->
      if (name != icon) setAliasEnabled(packageManager, packageName, entry, false)
    }
  }

  private fun isAliasEnabled(packageManager: PackageManager, packageName: String, entry: AppIconEntry): Boolean =
    when (packageManager.getComponentEnabledSetting(ComponentName(packageName, "$packageName.${entry.alias}"))) {
      PackageManager.COMPONENT_ENABLED_STATE_ENABLED -> true
      PackageManager.COMPONENT_ENABLED_STATE_DEFAULT -> entry.enabledByDefault
      else -> false
    }

  private fun setAliasEnabled(
    packageManager: PackageManager,
    packageName: String,
    entry: AppIconEntry,
    enabled: Boolean,
  ) {
    packageManager.setComponentEnabledSetting(
      ComponentName(packageName, "$packageName.${entry.alias}"),
      if (enabled) PackageManager.COMPONENT_ENABLED_STATE_ENABLED
      else PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
      PackageManager.DONT_KILL_APP,
    )
  }
}
