package cn.toside.anylisten.mobile.modules.app

import android.app.Activity
import android.app.NotificationManager
import android.content.BroadcastReceiver
import android.content.ComponentCallbacks
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.Process
import android.provider.Settings
import android.util.DisplayMetrics
import android.view.Window
import androidx.core.content.FileProvider
import androidx.core.view.WindowCompat
import androidx.window.layout.WindowMetricsCalculator
import cn.toside.anylisten.mobile.ThemePrefs
import cn.toside.anylisten.mobile.modules.NativeAppSpec
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import com.facebook.react.interfaces.ExtraWindowEventListener
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.io.File
import java.io.IOException
import java.util.ArrayDeque
import java.util.Collections
import java.util.WeakHashMap
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.RejectedExecutionException
import java.util.Locale

class AppModule(context: ReactApplicationContext) :
    NativeAppSpec(context),
    ActivityEventListener,
    ComponentCallbacks,
    LifecycleEventListener,
    ExtraWindowEventListener {
  private data class WindowSize(val width: Int, val height: Int, val rawWidth: Int, val rawHeight: Int, val scale: Float)
  private data class AppIconEntry(val alias: String, val enabledByDefault: Boolean)

  private val appContext = context
  private val installLock = Any()
  private val cacheLock = Any()
  private val cacheExecutor: ExecutorService = Executors.newSingleThreadExecutor { runnable ->
    Thread(runnable, "AppCache").apply { priority = Thread.NORM_PRIORITY - 1 }
  }
  private var pendingInstall: Pair<File, Promise>? = null
  private var lastWindowSize: WindowSize? = null
  private var darkNavigationBar: Boolean? = null
  private val extraWindows: MutableSet<Window> = Collections.newSetFromMap(WeakHashMap())

  private val screenReceiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
      val state = when (intent?.action) {
        Intent.ACTION_SCREEN_ON -> "ON"
        Intent.ACTION_SCREEN_OFF -> "OFF"
        else -> return
      }
      emitEvent(SCREEN_STATE_EVENT, state)
    }
  }

  init {
    appContext.addActivityEventListener(this)
    appContext.addLifecycleEventListener(this)
    appContext.addExtraWindowEventListener(this)
    appContext.registerComponentCallbacks(this)
    val filter = IntentFilter().apply {
      addAction(Intent.ACTION_SCREEN_ON)
      addAction(Intent.ACTION_SCREEN_OFF)
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      appContext.registerReceiver(screenReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
    } else {
      @Suppress("DEPRECATION")
      appContext.registerReceiver(screenReceiver, filter)
    }
    lastWindowSize = readWindowSize()
  }

  override fun exitApp(promise: Promise) {
    val activity = appContext.currentActivity
    if (activity == null) {
      promise.reject("E_APP_ACTIVITY", "No active Activity")
      return
    }
    activity.runOnUiThread {
      // 使用 finishAndRemoveTask 同时将任务从最近任务列表中移除
      activity.finishAndRemoveTask()
      promise.resolve(null)
      // 延迟一小段时间,待 Activity 销毁、服务停止等清理完成后直接结束进程,
      // 避免进程以空进程形式驻留,确保后台播放服务彻底退出
      Handler(Looper.getMainLooper()).postDelayed({
        Process.killProcess(Process.myPid())
      }, 300)
    }
  }

  override fun getSupportedAbis(promise: Promise) {
    val abis = Arguments.createArray()
    Build.SUPPORTED_ABIS.forEach(abis::pushString)
    promise.resolve(abis)
  }

  override fun installApk(filePath: String, promise: Promise) {
    val apk = try {
      validateApk(filePath)
    } catch (error: Exception) {
      promise.reject("E_INSTALL_APK", error.message ?: "Invalid APK file", error)
      return
    }
    val activity = appContext.currentActivity
    if (activity == null) {
      promise.reject("E_APP_ACTIVITY", "No active Activity")
      return
    }
    // Try to install directly first; only request the unknown-apps permission if launching the installer fails.
    launchInstaller(activity, apk, promise) {
      requestInstallPermission(activity, apk, promise)
    }
  }

  override fun screenkeepAwake(keepAwake: Boolean, promise: Promise) {
    val activity = appContext.currentActivity
    if (activity == null) {
      promise.reject("E_APP_ACTIVITY", "No active Activity")
      return
    }
    activity.runOnUiThread {
      if (keepAwake) activity.window.addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
      else activity.window.clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
      promise.resolve(null)
    }
  }

  override fun getDeviceName(promise: Promise) {
    val manufacturer = Build.MANUFACTURER.orEmpty().trim()
    val model = Build.MODEL.orEmpty().trim()
    promise.resolve(if (model.startsWith(manufacturer, ignoreCase = true)) model else "$manufacturer $model".trim())
  }

  override fun isNotificationsEnabled(promise: Promise) {
    val manager = appContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    promise.resolve(manager.areNotificationsEnabled())
  }

  override fun openNotificationPermissionActivity(promise: Promise) {
    val activity = appContext.currentActivity
    if (activity == null) {
      promise.resolve(false)
      return
    }
    try {
      activity.runOnUiThread {
        try {
          val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, appContext.packageName)
          } else {
            Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:${appContext.packageName}"))
          }
          activity.startActivity(intent)
          promise.resolve(true)
        } catch (_: Exception) {
          promise.resolve(false)
        }
      }
    } catch (_: Exception) {
      promise.resolve(false)
    }
  }

  override fun shareText(shareTitle: String, title: String, text: String, promise: Promise) {
    if (text.length > MAX_SHARE_TEXT_LENGTH) {
      promise.reject("E_SHARE_TEXT", "Text is too long to share")
      return
    }
    val activity = appContext.currentActivity
    if (activity == null) {
      promise.reject("E_APP_ACTIVITY", "No active Activity")
      return
    }
    activity.runOnUiThread {
      try {
        val sendIntent = Intent(Intent.ACTION_SEND).apply {
          type = "text/plain"
          putExtra(Intent.EXTRA_SUBJECT, title)
          putExtra(Intent.EXTRA_TEXT, text)
        }
        activity.startActivity(Intent.createChooser(sendIntent, shareTitle))
        promise.resolve(null)
      } catch (error: Exception) {
        promise.reject("E_SHARE_TEXT", error.message ?: "Unable to share text", error)
      }
    }
  }

  override fun getSystemLocale(promise: Promise) {
    promise.resolve(if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) android.os.LocaleList.getDefault().toLanguageTags() else Locale.getDefault().toLanguageTag())
  }

  override fun getWindowSize(): WritableMap = windowSizeMap(readWindowSize())

  override fun getStoredThemeDark(): Boolean = ThemePrefs.isDark(appContext)

  override fun setAppIcon(icon: String, promise: Promise) {
    val entry = APP_ICON_ALIASES[icon]
    if (entry == null) {
      promise.reject("E_APP_ICON", "Unsupported app icon: $icon")
      return
    }
    try {
      val packageManager = appContext.packageManager
      val packageName = appContext.packageName
      val aliasStatesMatch =
          APP_ICON_ALIASES.all { (name, candidate) ->
            val component = ComponentName(packageName, "$packageName.${candidate.alias}")
            isAppIconAliasEnabled(packageManager, component, candidate) == (name == icon)
          }
      // Skip the redundant package component updates when the requested icon is already active.
      if (aliasStatesMatch) {
        promise.resolve(null)
        return
      }
      // Enable the selected alias first so the launcher always has an entry to show.
      packageManager.setComponentEnabledSetting(
          ComponentName(packageName, "$packageName.${entry.alias}"),
          PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
          PackageManager.DONT_KILL_APP,
      )
      APP_ICON_ALIASES.forEach { (name, other) ->
        if (name == icon) return@forEach
        packageManager.setComponentEnabledSetting(
            ComponentName(packageName, "$packageName.${other.alias}"),
            PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
            PackageManager.DONT_KILL_APP,
        )
      }
      promise.resolve(null)
    } catch (error: Exception) {
      promise.reject("E_APP_ICON", error.message ?: "Unable to switch app icon", error)
    }
  }

  private fun isAppIconAliasEnabled(
      packageManager: PackageManager,
      component: ComponentName,
      entry: AppIconEntry,
  ): Boolean =
      when (packageManager.getComponentEnabledSetting(component)) {
        PackageManager.COMPONENT_ENABLED_STATE_ENABLED -> true
        PackageManager.COMPONENT_ENABLED_STATE_DEFAULT -> entry.enabledByDefault
        else -> false
      }

  override fun setNavigationBarAppearance(isDark: Boolean, promise: Promise) {
    darkNavigationBar = isDark
    ThemePrefs.setDark(appContext, isDark)
    val activity = appContext.currentActivity
    if (activity == null || activity.isFinishing || activity.isDestroyed) {
      promise.resolve(null)
      return
    }
    activity.runOnUiThread {
      ThemePrefs.applyWindowBackground(activity.window, isDark)
      applyNavigationBarAppearanceToAllWindows(activity, isDark)
      promise.resolve(null)
    }
  }

  override fun isIgnoringBatteryOptimization(promise: Promise) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
      promise.resolve(true)
      return
    }
    val manager = appContext.getSystemService(Context.POWER_SERVICE) as PowerManager
    promise.resolve(manager.isIgnoringBatteryOptimizations(appContext.packageName))
  }

  override fun handleRequestIgnoreBatteryOptimization(promise: Promise) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
      promise.resolve(true)
      return
    }
    val activity = appContext.currentActivity
    if (activity == null) {
      promise.resolve(false)
      return
    }
    try {
      activity.runOnUiThread {
        try {
          val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:${appContext.packageName}"))
          activity.startActivity(intent)
          promise.resolve(true)
        } catch (_: Exception) {
          promise.resolve(false)
        }
      }
    } catch (_: Exception) {
      promise.resolve(false)
    }
  }

  override fun getAppCacheSize(promise: Promise) = runCacheOperation(promise) {
    synchronized(cacheLock) {
      cacheDirectories().sumOf(::directorySize).toDouble()
    }
  }

  override fun clearAppCache(promise: Promise) = runCacheOperation(promise) {
    synchronized(cacheLock) {
      cacheDirectories().forEach { directory ->
        if (!directory.exists()) return@forEach
        if (!directory.isDirectory) throw IOException("Cache path is not a directory: ${directory.path}")
        val children = directory.listFiles() ?: throw IOException("Unable to list cache directory: ${directory.path}")
        children.forEach { child ->
          if (!child.deleteRecursively()) throw IOException("Unable to delete cache entry: ${child.path}")
        }
      }
    }
    null
  }

  override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
    if (requestCode != REQUEST_INSTALL_PERMISSION) return
    val request = synchronized(installLock) { pendingInstall.also { pendingInstall = null } } ?: return
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && appContext.packageManager.canRequestPackageInstalls()) {
      val currentActivity = appContext.currentActivity ?: activity
      launchInstaller(currentActivity, request.first, request.second, null)
    } else {
      request.second.reject("E_INSTALL_PERMISSION", "Permission to install unknown apps was not granted")
    }
  }

  override fun onNewIntent(intent: Intent) = Unit

  override fun onConfigurationChanged(newConfig: Configuration) {
    emitWindowSizeIfChanged()
  }

  override fun onLowMemory() = Unit

  override fun onHostResume() {
    // The activity may not be attached when the module is first created, so refresh once it is available.
    emitWindowSizeIfChanged()
    darkNavigationBar?.let { isDark ->
      val activity = appContext.currentActivity
      if (activity != null && !activity.isFinishing && !activity.isDestroyed) {
        activity.runOnUiThread { applyNavigationBarAppearanceToAllWindows(activity, isDark) }
      }
    }
  }

  override fun onHostPause() = Unit

  override fun onHostDestroy() = Unit

  override fun onExtraWindowCreate(window: Window) {
    synchronized(extraWindows) { extraWindows.add(window) }
    val isDark = darkNavigationBar ?: appContext.currentActivity?.window?.let { activityWindow ->
      val controller = WindowCompat.getInsetsController(activityWindow, activityWindow.decorView)
      !controller.isAppearanceLightNavigationBars
    } ?: return
    applyNavigationBarAppearance(window, isDark)
  }

  override fun onExtraWindowDestroy(window: Window) {
    synchronized(extraWindows) { extraWindows.remove(window) }
  }

  override fun invalidate() {
    cacheExecutor.shutdown()
    appContext.removeActivityEventListener(this)
    appContext.removeLifecycleEventListener(this)
    appContext.removeExtraWindowEventListener(this)
    appContext.unregisterComponentCallbacks(this)
    try {
      appContext.unregisterReceiver(screenReceiver)
    } catch (_: IllegalArgumentException) {
      // The receiver may already have been unregistered by the host.
    }
    synchronized(installLock) {
      pendingInstall?.second?.reject("E_INSTALL_APK", "App module was destroyed")
      pendingInstall = null
    }
    super.invalidate()
  }

  private fun validateApk(filePath: String): File {
    require(filePath.isNotBlank()) { "APK path must not be empty" }
    val file = File(filePath).canonicalFile
    val cacheRoot = appContext.cacheDir.canonicalFile
    require(file.path.startsWith(cacheRoot.path + File.separator)) { "APK must be inside the app cache directory" }
    require(file.extension.equals("apk", ignoreCase = true)) { "File must have an APK extension" }
    require(file.isFile && file.canRead() && file.length() > 0) { "APK file is missing, unreadable, or empty" }
    return file
  }

  private fun cacheDirectories(): List<File> =
    listOfNotNull(appContext.cacheDir, appContext.externalCacheDir)
      .map { it.canonicalFile }
      .distinctBy { it.path }

  private fun directorySize(root: File): Long {
    if (!root.exists()) return 0L
    if (!root.isDirectory) throw IOException("Cache path is not a directory: ${root.path}")

    val rootPath = root.canonicalPath
    val pending = ArrayDeque<File>().apply { addLast(root) }
    val visited = HashSet<String>()
    var total = 0L
    while (pending.isNotEmpty()) {
      val file = pending.removeLast().canonicalFile
      val path = file.path
      if (path != rootPath && !path.startsWith(rootPath + File.separator)) continue
      if (!visited.add(path)) continue
      when {
        file.isFile -> {
          if (!file.canRead()) throw IOException("Unable to read cache file: $path")
          total = Math.addExact(total, file.length())
        }
        file.isDirectory -> {
          val children = file.listFiles() ?: throw IOException("Unable to list cache directory: $path")
          children.forEach(pending::addLast)
        }
      }
    }
    return total
  }

  private fun runCacheOperation(promise: Promise, operation: () -> Any?) {
    try {
      cacheExecutor.execute {
        try {
          promise.resolve(operation())
        } catch (error: Exception) {
          promise.reject("E_APP_CACHE", error.message ?: "Unable to access app cache", error)
        }
      }
    } catch (error: RejectedExecutionException) {
      promise.reject("E_APP_CACHE", "App cache module is no longer available", error)
    }
  }

  private fun requestInstallPermission(activity: Activity, apk: File, promise: Promise) {
    synchronized(installLock) {
      if (pendingInstall != null) {
        promise.reject("E_INSTALL_APK", "Another APK installation request is active")
        return
      }
      pendingInstall = apk to promise
    }
    activity.runOnUiThread {
      try {
        val intent = Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${appContext.packageName}"))
        activity.startActivityForResult(intent, REQUEST_INSTALL_PERMISSION)
      } catch (error: Exception) {
        synchronized(installLock) { pendingInstall = null }
        promise.reject("E_INSTALL_APK", error.message ?: "Unable to open install permission settings", error)
      }
    }
  }

  private fun launchInstaller(activity: Activity, apk: File, promise: Promise, onFailure: (() -> Unit)?) {
    activity.runOnUiThread {
      try {
        val uri = FileProvider.getUriForFile(appContext, "${appContext.packageName}.provider", apk)
        val intent = Intent(Intent.ACTION_VIEW).apply {
          setDataAndType(uri, APK_MIME_TYPE)
          addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        activity.startActivity(intent)
        promise.resolve(null)
      } catch (error: Exception) {
        if (onFailure != null) {
          onFailure()
        } else {
          promise.reject("E_INSTALL_APK", error.message ?: "Unable to launch package installer", error)
        }
      }
    }
  }

  private fun applyNavigationBarAppearanceToAllWindows(activity: Activity, isDark: Boolean) {
    applyNavigationBarAppearance(activity.window, isDark)
    val windows = synchronized(extraWindows) { extraWindows.toList() }
    for (window in windows) {
      applyNavigationBarAppearance(window, isDark)
    }
  }

  @Suppress("DEPRECATION")
  private fun applyNavigationBarAppearance(window: Window, isDark: Boolean) {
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

  private fun emitWindowSizeIfChanged() {
    val size = readWindowSize()
    if (size == lastWindowSize) return
    lastWindowSize = size
    emitEvent(WINDOW_SIZE_EVENT, windowSizeMap(size))
  }

  private fun readWindowSize(): WindowSize {
    val metrics: DisplayMetrics = appContext.resources.displayMetrics
    val raw = readRawWindowSize()
    return WindowSize(metrics.widthPixels, metrics.heightPixels, raw.first, raw.second, metrics.density)
  }

  private fun readRawWindowSize(): Pair<Int, Int> {
    val activity = appContext.currentActivity ?: return fallbackRawWindowSize()
    // Resources.displayMetrics excludes system bars on Android 14 and below even in edge-to-edge mode,
    // so page backgrounds need the full window bounds to cover the navigation bar (issue #620).
    // Window bounds include the system bar areas under edge-to-edge and stay stable when the IME opens.
    val bounds = runCatching {
      WindowMetricsCalculator.getOrCreate().computeCurrentWindowMetrics(activity).bounds
    }.getOrNull()
    if (bounds == null || bounds.width() <= 0 || bounds.height() <= 0) return fallbackRawWindowSize()
    return bounds.width() to bounds.height()
  }

  private fun fallbackRawWindowSize(): Pair<Int, Int> {
    val metrics = appContext.resources.displayMetrics
    return metrics.widthPixels to metrics.heightPixels
  }

  private fun windowSizeMap(size: WindowSize): WritableMap = Arguments.createMap().apply {
    putDouble("width", size.width.toDouble())
    putDouble("height", size.height.toDouble())
    putDouble("rawWidth", size.rawWidth.toDouble())
    putDouble("rawHeight", size.rawHeight.toDouble())
    putDouble("scale", size.scale.toDouble())
  }

  private fun emitEvent(eventName: String, payload: Any) {
    if (!appContext.hasActiveReactInstance()) return
    appContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java).emit(eventName, payload)
  }

  companion object {
    private const val REQUEST_INSTALL_PERMISSION = 27868
    private const val APK_MIME_TYPE = "application/vnd.android.package-archive"
    private const val MAX_SHARE_TEXT_LENGTH = 256 * 1024
    private const val SCREEN_STATE_EVENT = "AppScreenState"
    private const val WINDOW_SIZE_EVENT = "AppWindowSize"
    private val APP_ICON_ALIASES =
        mapOf(
            "default" to AppIconEntry("MainActivityDefault", false),
            "dark" to AppIconEntry("MainActivityDark", false),
            "blue" to AppIconEntry("MainActivityBlue", true),
            "new_year" to AppIconEntry("MainActivityNewYear", false),
        )
  }
}
