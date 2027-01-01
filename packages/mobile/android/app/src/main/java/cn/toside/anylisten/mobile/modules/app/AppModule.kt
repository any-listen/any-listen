package cn.toside.anylisten.mobile.modules.app

import android.app.Activity
import android.app.NotificationManager
import android.content.BroadcastReceiver
import android.content.ComponentCallbacks
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.res.Configuration
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.Process
import android.provider.Settings
import android.view.Window
import cn.toside.anylisten.mobile.ThemePrefs
import cn.toside.anylisten.mobile.modules.NativeAppSpec
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import com.facebook.react.interfaces.ExtraWindowEventListener
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.util.Locale

class AppModule(context: ReactApplicationContext) :
    NativeAppSpec(context),
    ActivityEventListener,
    ComponentCallbacks,
    LifecycleEventListener,
    ExtraWindowEventListener {
  private val appContext = context
  private val apkInstaller = ApkInstaller(context)
  private val appCacheManager = AppCacheManager(context)
  private val navigationBarStyler = NavigationBarStyler()
  private val windowSizeTracker = WindowSizeTracker(context) { size -> emitEvent(WINDOW_SIZE_EVENT, size) }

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

  override fun installApk(filePath: String, promise: Promise) = apkInstaller.install(filePath, promise)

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

  override fun getWindowSize(): WritableMap = windowSizeTracker.snapshot()

  override fun getStoredThemeDark(): Boolean = ThemePrefs.isDark(appContext)

  override fun setAppIcon(icon: String, promise: Promise) {
    try {
      AppIconSwitcher.apply(appContext, icon)
      promise.resolve(null)
    } catch (error: Exception) {
      promise.reject("E_APP_ICON", error.message ?: "Unable to switch app icon", error)
    }
  }

  override fun setNavigationBarAppearance(isDark: Boolean, promise: Promise) {
    navigationBarStyler.update(appContext, isDark, appContext.currentActivity)
    promise.resolve(null)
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

  override fun getAppCacheSize(promise: Promise) = appCacheManager.getSize(promise)

  override fun clearAppCache(promise: Promise) = appCacheManager.clear(promise)

  override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
    apkInstaller.onActivityResult(activity, requestCode)
  }

  override fun onNewIntent(intent: Intent) = Unit

  override fun onConfigurationChanged(newConfig: Configuration) {
    windowSizeTracker.emitIfChanged()
  }

  override fun onLowMemory() = Unit

  override fun onHostResume() {
    // The activity may not be attached when the module is first created, so refresh once it is available.
    windowSizeTracker.emitIfChanged()
    appContext.currentActivity?.let(navigationBarStyler::reapply)
  }

  override fun onHostPause() = Unit

  override fun onHostDestroy() = Unit

  override fun onExtraWindowCreate(window: Window) {
    navigationBarStyler.onExtraWindowCreate(window, appContext.currentActivity)
  }

  override fun onExtraWindowDestroy(window: Window) {
    navigationBarStyler.onExtraWindowDestroy(window)
  }

  override fun invalidate() {
    apkInstaller.invalidate()
    appCacheManager.close()
    appContext.removeActivityEventListener(this)
    appContext.removeLifecycleEventListener(this)
    appContext.removeExtraWindowEventListener(this)
    appContext.unregisterComponentCallbacks(this)
    try {
      appContext.unregisterReceiver(screenReceiver)
    } catch (_: IllegalArgumentException) {
      // The receiver may already have been unregistered by the host.
    }
    super.invalidate()
  }

  private fun emitEvent(eventName: String, payload: Any) {
    if (!appContext.hasActiveReactInstance()) return
    appContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java).emit(eventName, payload)
  }

  companion object {
    private const val MAX_SHARE_TEXT_LENGTH = 256 * 1024
    private const val SCREEN_STATE_EVENT = "AppScreenState"
    private const val WINDOW_SIZE_EVENT = "AppWindowSize"
  }
}
