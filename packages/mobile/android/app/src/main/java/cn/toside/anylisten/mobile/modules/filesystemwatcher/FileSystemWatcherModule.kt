package cn.toside.anylisten.mobile.modules.filesystemwatcher

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.database.ContentObserver
import android.net.Uri
import android.os.Build
import android.os.CancellationSignal
import android.os.Environment
import android.os.FileObserver
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.storage.StorageManager
import android.provider.DocumentsContract
import android.system.ErrnoException
import android.system.Os
import android.system.OsConstants
import cn.toside.anylisten.mobile.modules.NativeFileSystemWatcherSpec
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.io.File
import java.io.IOException
import java.util.ArrayDeque
import java.util.Locale
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.ScheduledFuture
import java.util.concurrent.ScheduledThreadPoolExecutor
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

class FileSystemWatcherModule(private val context: ReactApplicationContext) : NativeFileSystemWatcherSpec(context) {
  private val tasks = ConcurrentHashMap<String, WatchTask>()
  private val lifecycleLock = Any()
  private var invalidated = false

  override fun createWatchDir(dir: String, options: ReadableMap, promise: Promise) {
    try {
      require(dir.isNotBlank()) { "Directory must not be empty" }
      val depth = options.number("depth", -1, Int.MAX_VALUE.toLong()).toInt()
      val interval = options.number("pollingInterval", MIN_POLL_INTERVAL, Int.MAX_VALUE.toLong())
      val atomic = options.number("atomic", 0, Int.MAX_VALUE.toLong())
      val filters = requireNotNull(options.getArray("filter"))
      val extensions = (0 until filters.size()).map {
        requireNotNull(filters.getString(it)).removePrefix(".").lowercase(Locale.ROOT)
      }.toSet()
      val id = UUID.randomUUID().toString()
      val task = WatchTask(id, dir, depth, options.getBoolean("polling"), interval,
        options.getBoolean("ignorePermissionErrors"), atomic, extensions)
      synchronized(lifecycleLock) {
        check(!invalidated) { "Watcher module is unavailable" }
        check(tasks.size < MAX_TASKS) { "Too many watcher tasks" }
        tasks[id] = task
      }
      promise.resolve(id)
    } catch (error: Exception) {
      promise.reject("E_WATCHER", error.message, error)
    }
  }

  override fun startWatchDir(taskId: String, promise: Promise) {
    try {
      synchronized(lifecycleLock) {
        check(!invalidated) { "Watcher module is unavailable" }
        requireNotNull(tasks[taskId]) { "Unknown watcher: $taskId" }.start()
      }
      promise.resolve(null)
    } catch (error: Exception) {
      promise.reject("E_WATCHER", error.message, error)
    }
  }

  override fun closeWatchDir(taskId: String, promise: Promise) {
    synchronized(lifecycleLock) { tasks.remove(taskId)?.close() }
    promise.resolve(null)
  }

  override fun invalidate() {
    synchronized(lifecycleLock) {
      invalidated = true
      tasks.values.forEach { it.close() }
      tasks.clear()
    }
    super.invalidate()
  }

  private fun ReadableMap.number(key: String, min: Long, max: Long): Long {
    val value = getDouble(key)
    require(value.isFinite() && value >= min && value <= max && value % 1.0 == 0.0) { "Invalid $key" }
    return value.toLong()
  }

  private data class ResolvedTree(val root: File, val treeUri: Uri, val rootDocId: String)

  /**
   * Resolves a SAF tree URI from Android's ExternalStorageProvider to the real
   * filesystem path, but only when the app can actually read that path directly.
   * Otherwise callers stay on the DocumentTree/ContentObserver path.
   */
  private fun resolveExternalStorageTree(uri: Uri): ResolvedTree? {
    if (uri.authority != EXTERNAL_STORAGE_AUTHORITY || !DocumentsContract.isTreeUri(uri)) return null
    return try {
      val rootDocId = DocumentsContract.getTreeDocumentId(uri)
      val separator = rootDocId.indexOf(':')
      val volumeId = if (separator >= 0) rootDocId.substring(0, separator) else rootDocId
      val relativePath = if (separator >= 0) rootDocId.substring(separator + 1) else ""
      val storageRoot = resolveVolumeRoot(volumeId)?.canonicalFile ?: return null
      val segments = relativePath.split('/').filter { it.isNotEmpty() }
      if (segments.any { it == "." || it == ".." }) return null
      val target = if (segments.isEmpty()) storageRoot
        else File(storageRoot, segments.joinToString(File.separator)).canonicalFile
      if (!isSameOrChild(target, storageRoot) || !hasFilesystemAccess(target)) return null
      ResolvedTree(target, uri, rootDocId)
    } catch (_: Exception) {
      null
    }
  }

  @Suppress("DEPRECATION")
  private fun resolveVolumeRoot(volumeId: String): File? {
    if (volumeId.equals("primary", ignoreCase = true)) return Environment.getExternalStorageDirectory()
    val storageManager = context.getSystemService(StorageManager::class.java)
    val volume = storageManager?.storageVolumes?.firstOrNull { it.uuid?.equals(volumeId, ignoreCase = true) == true }
    if (volume != null) {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) return volume.directory
      return File("/storage/${volume.uuid}")
    }
    return File("/storage/$volumeId").takeIf { it.exists() }
  }

  private fun isSameOrChild(target: File, root: File): Boolean {
    val rootPath = root.path.trimEnd(File.separatorChar)
    return target.path == rootPath || target.path.startsWith(rootPath + File.separatorChar)
  }

  private fun hasFilesystemAccess(target: File): Boolean {
    if (!target.exists() || !target.isDirectory || !target.canRead()) return false
    val appContext = context.applicationContext ?: context
    val appDirs = listOfNotNull(
      appContext.getExternalFilesDir(null),
      appContext.externalCacheDir,
      appContext.filesDir,
      appContext.cacheDir,
    )
    val appOwned = appDirs.any { dir ->
      try {
        isSameOrChild(target, dir.canonicalFile)
      } catch (_: Exception) {
        false
      }
    }
    if (!appOwned) {
      val allowed = when {
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.R -> Environment.isExternalStorageManager()
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && Environment.isExternalStorageLegacy() -> true
        else -> appContext.checkSelfPermission(Manifest.permission.READ_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED ||
          appContext.checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED
      }
      if (!allowed) return false
    }
    return try {
      Os.access(target.path, OsConstants.R_OK or OsConstants.X_OK)
    } catch (_: ErrnoException) {
      false
    }
  }

  private inner class WatchTask(
    private val id: String,
    private val dir: String,
    private val depth: Int,
    private val polling: Boolean,
    private val interval: Long,
    private val ignorePermissions: Boolean,
    private val atomic: Long,
    private val extensions: Set<String>,
  ) {
    private val executor = ScheduledThreadPoolExecutor(1).apply { removeOnCancelPolicy = true }
    private val closed = AtomicBoolean(false)
    private val cancellation = CancellationSignal()
    private val scanQueued = AtomicBoolean(false)
    private val eventLock = Any()
    private val scanLock = Any()
    private val observers = mutableMapOf<String, FileObserver>()
    private val changedPaths = mutableSetOf<String>()
    private val eventsOverflow = AtomicBoolean(false)
    private val pendingUnlinks = mutableMapOf<String, ScheduledFuture<*>>()
    private var snapshot = emptyMap<String, FileMetadata>()
    private var started = false
    private var ready = false
    private var lastError: String? = null
    private val isContent = dir.startsWith("content://")
    private val contentUri: Uri? = if (isContent) Uri.parse(dir) else null
    private val resolvedTree: ResolvedTree? = contentUri?.let { resolveExternalStorageTree(it) }
    private val useContentQueries = isContent && resolvedTree == null
    private val rootDirectory: File = resolvedTree?.root ?: File(dir)
    @Volatile private var stableScanCount = 0
    @Volatile private var contentNotificationSeen = false
    private var fallbackTask: ScheduledFuture<*>? = null
    private var contentObserver: ContentObserver? = null
    private val powerManager: PowerManager? by lazy { context.getSystemService(Context.POWER_SERVICE) as? PowerManager }

    fun start() {
      check(!started && !closed.get()) { "Watcher already started or closed" }
      started = true
      if (!polling && useContentQueries) registerContentObserver()
      queueScan(0)
    }

    fun close() {
      synchronized(eventLock) { closed.set(true) }
      cancellation.cancel()
      contentObserver?.let {
        contentObserver = null
        runCatching { context.contentResolver.unregisterContentObserver(it) }
      }
      synchronized(scanLock) {
        fallbackTask?.cancel(false)
        fallbackTask = null
      }
      executor.shutdownNow()
      synchronized(observers) {
        observers.values.forEach { it.stopWatching() }
        observers.clear()
      }
    }

    private fun registerContentObserver() {
      val uri = contentUri ?: return
      val observer = object : ContentObserver(Handler(Looper.getMainLooper())) {
        override fun onChange(selfChange: Boolean, uri: Uri?) {
          contentNotificationSeen = true
          stableScanCount = 0
          queueScan(CONTENT_EVENT_DEBOUNCE_MS)
        }
      }
      try {
        // notifyForDescendants covers document/children URIs beneath this tree URI.
        context.contentResolver.registerContentObserver(uri, true, observer)
        contentObserver = observer
      } catch (_: Exception) {
        // Provider unavailable; the adaptive fallback scanner still covers changes.
      }
    }

    private fun queueScan(delayMs: Long = NATIVE_EVENT_DEBOUNCE_MS) {
      if (closed.get() || !scanQueued.compareAndSet(false, true)) return
      try {
        synchronized(scanLock) {
          fallbackTask?.cancel(false)
          fallbackTask = null
        }
        executor.schedule({
          scanQueued.set(false)
          scan()
        }, delayMs, TimeUnit.MILLISECONDS)
      } catch (_: java.util.concurrent.RejectedExecutionException) {
        scanQueued.set(false)
      }
    }

    private fun scheduleFallback() {
      if (closed.get() || scanQueued.get()) return
      val delay = computeFallbackDelay()
      synchronized(scanLock) {
        if (closed.get() || scanQueued.get()) return
        fallbackTask?.cancel(false)
        try {
          fallbackTask = executor.schedule({
            synchronized(scanLock) { fallbackTask = null }
            scan()
          }, delay, TimeUnit.MILLISECONDS)
        } catch (_: java.util.concurrent.RejectedExecutionException) {
          fallbackTask = null
        }
      }
    }

    private fun computeFallbackDelay(): Long {
      if (polling) return interval
      val (base, max) = if (useContentQueries) {
        if (contentNotificationSeen) {
          maxOf(interval, CONTENT_NOTIFICATION_FALLBACK_BASE) to CONTENT_NOTIFICATION_FALLBACK_MAX
        } else {
          maxOf(interval, CONTENT_FALLBACK_BASE) to CONTENT_FALLBACK_MAX
        }
      } else {
        NATIVE_FALLBACK_BASE to NATIVE_FALLBACK_MAX
      }
      var delay = base
      var remaining = stableScanCount.coerceAtMost(MAX_BACKOFF_STEPS)
      while (remaining > 0) {
        delay = (delay * 2).coerceAtMost(max)
        remaining--
      }
      if (!isDeviceInteractive()) {
        val offScreenCap = maxOf(max * 2, OFF_SCREEN_MIN_FALLBACK)
        delay = maxOf(delay * 2, OFF_SCREEN_MIN_FALLBACK).coerceAtMost(offScreenCap)
      }
      return delay
    }

    private fun isDeviceInteractive(): Boolean = try {
      powerManager?.isInteractive ?: true
    } catch (_: Exception) {
      true
    }

    private fun scan() {
      if (closed.get()) return
      val changed = synchronized(changedPaths) { changedPaths.toSet().also { changedPaths.clear() } }
      val overflow = eventsOverflow.getAndSet(false)
      val wasReady = ready
      try {
        val current = mutableMapOf<String, FileMetadata>()
        val directories = mutableSetOf<String>()
        if (useContentQueries) {
          scanDocument(requireNotNull(contentUri), current)
        } else {
          val tree = resolvedTree
          val outputPath: (File) -> String = if (tree != null) {
            { file -> documentUriFor(tree, file) }
          } else {
            { file -> file.absolutePath }
          }
          scanFile(rootDirectory, current, directories, outputPath)
        }
        if (closed.get()) return
        if (!useContentQueries && !polling) synchronized(observers) {
          val obsolete = observers.keys - directories
          obsolete.forEach { observers.remove(it)?.stopWatching() }
        }
        val changes = watchDiff(snapshot, current).toMutableList()
        val changedByDiff = changes.mapTo(mutableSetOf()) { it.path }
        if (ready) changed.forEach { path ->
          val metadata = current[path]
          if (metadata != null && snapshot.containsKey(path) && path !in changedByDiff) {
            changes.add(FileChange("change", path, metadata))
          }
        }
        changes.forEach { change ->
          when (change.action) {
            "unlink" -> {
              if (atomic == 0L) emit(change) else {
                pendingUnlinks.remove(change.path)?.cancel(false)
                pendingUnlinks[change.path] = executor.schedule({
                  pendingUnlinks.remove(change.path)
                  emit(change)
                }, atomic, TimeUnit.MILLISECONDS)
              }
            }
            "add" -> {
              val pending = pendingUnlinks.remove(change.path)
              if (pending != null) {
                pending.cancel(false)
                emit(change.copy(action = "change"))
              } else emit(change)
            }
            else -> emit(change)
          }
        }
        snapshot = current
        lastError = null
        if (overflow) emitType("error", "Too many filesystem events; some changes may have been missed")
        if (!ready) {
          ready = true
          emitType("ready")
        }
        if (wasReady && changes.isEmpty() && !overflow) {
          stableScanCount = (stableScanCount + 1).coerceAtMost(MAX_BACKOFF_STEPS)
        } else if (!wasReady || changes.isNotEmpty() || overflow) {
          stableScanCount = 0
        }
      } catch (error: Exception) {
        stableScanCount = 0
        synchronized(changedPaths) {
          changed.forEach { path ->
            if (changedPaths.size < MAX_DOCUMENT_ENTRIES) changedPaths.add(path)
            else eventsOverflow.set(true)
          }
        }
        if (overflow) eventsOverflow.set(true)
        if (!closed.get() && !(ignorePermissions && ready && error is SecurityException)) {
          val message = error.message ?: "Watcher scan failed"
          if (message != lastError) {
            lastError = message
            emitType("error", message)
          }
        }
      } finally {
        scheduleFallback()
      }
    }

    private fun scanFile(
      root: File,
      result: MutableMap<String, FileMetadata>,
      directories: MutableSet<String>,
      outputPath: (File) -> String,
    ) {
      val visited = mutableSetOf<String>()
      val pending = ArrayDeque<Pair<File, Int>>()
      pending.add(root to 0)
      var entries = 0
      while (pending.isNotEmpty() && !closed.get()) {
        val (file, level) = pending.removeFirst()
        if (!file.exists()) throw IOException("Directory is unavailable: ${file.path}")
        if (!file.isDirectory) throw IOException("Not a directory: ${file.path}")
        if (!visited.add(file.canonicalPath)) continue
        check(visited.size <= MAX_DOCUMENT_DIRECTORIES) { "Too many directories" }
        val path = file.absolutePath
        directories.add(path)
        if (!polling) synchronized(observers) {
          if (!closed.get() && !observers.containsKey(path)) {
            check(observers.size < MAX_OBSERVERS) { "Too many watched directories" }
            @Suppress("DEPRECATION")
            val observer = object : FileObserver(path, CREATE or DELETE or MOVED_FROM or MOVED_TO or MODIFY or CLOSE_WRITE or ATTRIB or DELETE_SELF or MOVE_SELF) {
              override fun onEvent(event: Int, name: String?) {
                if (name != null && accepts(name) && event and (CREATE or MOVED_TO or CLOSE_WRITE) != 0) {
                  val changedPath = outputPath(File(path, name))
                  synchronized(changedPaths) {
                    if (changedPaths.size < MAX_DOCUMENT_ENTRIES) changedPaths.add(changedPath)
                    else eventsOverflow.set(true)
                  }
                }
                queueScan()
              }
            }
            observer.startWatching()
            observers[path] = observer
          }
        }
        val children = file.listFiles() ?: if (!file.canRead()) throw SecurityException("Unable to read directory: $path")
          else throw IOException("Unable to list directory: $path")
        children.forEach { child ->
          check(++entries <= MAX_DOCUMENT_ENTRIES) { "Too many directory entries" }
          val metadata = try {
            Os.stat(child.absolutePath)
          } catch (error: ErrnoException) {
            if (error.errno == OsConstants.ENOENT) {
              val link = try { Os.lstat(child.absolutePath) } catch (_: ErrnoException) { null }
              if (link != null && OsConstants.S_ISLNK(link.st_mode)) return@forEach
            }
            if (error.errno == OsConstants.EACCES || error.errno == OsConstants.EPERM) {
              throw SecurityException("Unable to access: ${child.absolutePath}", error)
            }
            throw IOException("Unable to stat: ${child.absolutePath}", error)
          }
          if (OsConstants.S_ISDIR(metadata.st_mode)) {
            if (depth < 0 || level < depth) pending.add(child to level + 1)
          } else if (OsConstants.S_ISREG(metadata.st_mode) && accepts(child.name)) {
            check(result.size < MAX_DOCUMENT_ENTRIES) { "Too many files" }
            result[outputPath(child)] = FileMetadata(child.lastModified(), metadata.st_size, child.name)
          }
        }
      }
    }

    private fun documentUriFor(tree: ResolvedTree, file: File): String {
      val rootPath = tree.root.path.trimEnd(File.separatorChar)
      val filePath = file.path
      val relative = when {
        filePath == rootPath -> ""
        filePath.startsWith(rootPath + File.separatorChar) -> filePath.substring(rootPath.length + 1)
        else -> return file.absolutePath
      }
      val normalized = relative.replace(File.separatorChar, '/')
      val docId = if (normalized.isEmpty()) tree.rootDocId else "${tree.rootDocId}/$normalized"
      return DocumentsContract.buildDocumentUriUsingTree(tree.treeUri, docId).toString()
    }

    private fun scanDocument(uri: Uri, result: MutableMap<String, FileMetadata>) {
      require(DocumentsContract.isTreeUri(uri)) { "A document tree URI is required" }
      val rootId = if (uri.pathSegments.contains("document")) DocumentsContract.getDocumentId(uri) else DocumentsContract.getTreeDocumentId(uri)
      val visited = mutableSetOf<String>()
      val pending = ArrayDeque<Pair<String, Int>>()
      pending.add(rootId to 0)
      var entries = 0
      while (pending.isNotEmpty() && !closed.get()) {
        val (documentId, level) = pending.removeFirst()
        if (!visited.add(documentId)) continue
        check(visited.size <= MAX_DOCUMENT_DIRECTORIES) { "Too many document directories" }
        val childrenUri = DocumentsContract.buildChildDocumentsUriUsingTree(uri, documentId)
        try {
          val cursor = context.contentResolver.query(childrenUri, DOCUMENT_COLUMNS, null, null, null, cancellation)
            ?: throw IOException("Unable to list document directory: $documentId")
          cursor.use {
            while (it.moveToNext() && !closed.get()) {
              check(++entries <= MAX_DOCUMENT_ENTRIES) { "Too many document entries" }
              val childId = it.getString(0) ?: continue
              val name = it.getString(1) ?: continue
              if (it.getString(2) == DocumentsContract.Document.MIME_TYPE_DIR) {
                if (depth < 0 || level < depth) pending.add(childId to level + 1)
              } else if (accepts(name)) {
                val path = DocumentsContract.buildDocumentUriUsingTree(uri, childId).toString()
                result[path] = FileMetadata(if (it.isNull(3)) 0 else it.getLong(3), if (it.isNull(4)) 0 else it.getLong(4), name)
              }
            }
          }
        } catch (error: SecurityException) {
          throw error
        }
      }
    }

    private fun accepts(name: String): Boolean = extensions.isEmpty() || name.substringAfterLast('.', "").lowercase(Locale.ROOT) in extensions

    private fun emit(change: FileChange) {
      synchronized(eventLock) {
        if (closed.get()) return
        val event = Arguments.createMap().apply {
          putString("taskId", id)
          putString("type", change.action)
          putString("path", change.path)
          change.metadata?.let {
            putDouble("mtimeMs", it.modified.toDouble())
            putDouble("size", it.size.toDouble())
          }
        }
        context.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java).emit("fileSystemWatcher", event)
      }
    }

    private fun emitType(type: String, message: String? = null) {
      synchronized(eventLock) {
        if (closed.get()) return
        val event = Arguments.createMap().apply {
          putString("taskId", id)
          putString("type", type)
          if (message != null) putString("message", message)
        }
        context.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java).emit("fileSystemWatcher", event)
      }
    }
  }

  companion object {
    private const val MIN_POLL_INTERVAL = 100L
    private const val MAX_TASKS = 32
    private const val MAX_OBSERVERS = 4096
    private const val MAX_DOCUMENT_DIRECTORIES = 20_000
    private const val MAX_DOCUMENT_ENTRIES = 200_000
    private const val EXTERNAL_STORAGE_AUTHORITY = "com.android.externalstorage.documents"
    private const val NATIVE_EVENT_DEBOUNCE_MS = 100L
    private const val CONTENT_EVENT_DEBOUNCE_MS = 500L
    private const val NATIVE_FALLBACK_BASE = 5 * 60_000L
    private const val NATIVE_FALLBACK_MAX = 30 * 60_000L
    private const val CONTENT_FALLBACK_BASE = 60_000L
    private const val CONTENT_FALLBACK_MAX = 15 * 60_000L
    private const val CONTENT_NOTIFICATION_FALLBACK_BASE = 10 * 60_000L
    private const val CONTENT_NOTIFICATION_FALLBACK_MAX = 60 * 60_000L
    private const val OFF_SCREEN_MIN_FALLBACK = 5 * 60_000L
    private const val MAX_BACKOFF_STEPS = 8
    private val DOCUMENT_COLUMNS = arrayOf(
      DocumentsContract.Document.COLUMN_DOCUMENT_ID,
      DocumentsContract.Document.COLUMN_DISPLAY_NAME,
      DocumentsContract.Document.COLUMN_MIME_TYPE,
      DocumentsContract.Document.COLUMN_LAST_MODIFIED,
      DocumentsContract.Document.COLUMN_SIZE,
    )
  }
}
