package cn.toside.anylisten.mobile.modules.app

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import java.io.File

/**
 * Drives the system package installer: validates downloaded APK files and falls back to requesting the
 * "install unknown apps" permission when the installer refuses to launch.
 */
internal class ApkInstaller(private val context: ReactApplicationContext) {
  private val installLock = Any()
  private var pendingInstall: Pair<File, Promise>? = null

  fun install(filePath: String, promise: Promise) {
    val apk = try {
      validate(filePath)
    } catch (error: Exception) {
      promise.reject("E_INSTALL_APK", error.message ?: "Invalid APK file", error)
      return
    }
    val activity = context.currentActivity
    if (activity == null) {
      promise.reject("E_APP_ACTIVITY", "No active Activity")
      return
    }
    // Try to install directly first; only request the unknown-apps permission if launching the installer fails.
    launchInstaller(activity, apk, promise) { requestPermission(activity, apk, promise) }
  }

  fun onActivityResult(activity: Activity, requestCode: Int) {
    if (requestCode != REQUEST_INSTALL_PERMISSION) return
    val request = synchronized(installLock) { pendingInstall.also { pendingInstall = null } } ?: return
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && context.packageManager.canRequestPackageInstalls()) {
      launchInstaller(context.currentActivity ?: activity, request.first, request.second, null)
    } else {
      request.second.reject("E_INSTALL_PERMISSION", "Permission to install unknown apps was not granted")
    }
  }

  fun invalidate() {
    synchronized(installLock) {
      pendingInstall?.second?.reject("E_INSTALL_APK", "App module was destroyed")
      pendingInstall = null
    }
  }

  private fun validate(filePath: String): File {
    require(filePath.isNotBlank()) { "APK path must not be empty" }
    val file = File(filePath).canonicalFile
    val cacheRoot = context.cacheDir.canonicalFile
    require(file.path.startsWith(cacheRoot.path + File.separator)) { "APK must be inside the app cache directory" }
    require(file.extension.equals("apk", ignoreCase = true)) { "File must have an APK extension" }
    require(file.isFile && file.canRead() && file.length() > 0) { "APK file is missing, unreadable, or empty" }
    return file
  }

  private fun requestPermission(activity: Activity, apk: File, promise: Promise) {
    synchronized(installLock) {
      if (pendingInstall != null) {
        promise.reject("E_INSTALL_APK", "Another APK installation request is active")
        return
      }
      pendingInstall = apk to promise
    }
    activity.runOnUiThread {
      try {
        val intent = Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${context.packageName}"))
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
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.provider", apk)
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

  private companion object {
    private const val REQUEST_INSTALL_PERMISSION = 27868
    private const val APK_MIME_TYPE = "application/vnd.android.package-archive"
  }
}
