package cn.toside.anylisten.mobile.modules.app

import android.content.Context
import com.facebook.react.bridge.Promise
import java.io.File
import java.io.IOException
import java.util.ArrayDeque
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.RejectedExecutionException

/** Computes and clears the app cache directories on a serialized background thread. */
internal class AppCacheManager(context: Context) {
  private val appContext = context.applicationContext ?: context
  private val cacheLock = Any()
  private val cacheExecutor: ExecutorService = Executors.newSingleThreadExecutor { runnable ->
    Thread(runnable, "AppCache").apply { priority = Thread.NORM_PRIORITY - 1 }
  }

  fun getSize(promise: Promise) = submit(promise) {
    synchronized(cacheLock) { cacheDirectories().sumOf(::directorySize).toDouble() }
  }

  fun clear(promise: Promise) = submit(promise) {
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

  fun close() {
    cacheExecutor.shutdown()
  }

  private fun submit(promise: Promise, operation: () -> Any?) {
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
      // Skip symlinks that resolve outside of the cache directory.
      if (path != rootPath && !path.startsWith(rootPath + File.separator)) continue
      if (!visited.add(path)) continue
      if (file.isFile) {
        if (!file.canRead()) throw IOException("Unable to read cache file: $path")
        total = Math.addExact(total, file.length())
      } else if (file.isDirectory) {
        val children = file.listFiles() ?: throw IOException("Unable to list cache directory: $path")
        children.forEach(pending::addLast)
      }
    }
    return total
  }
}
