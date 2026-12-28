package cn.toside.anylisten.mobile.modules.utils

import android.net.Uri
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.WritableMap
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

private class DownloadTask(
  val id: String,
  val url: String,
  val file: File,
  val method: String,
  val headers: Map<String, String>,
  val progressInterval: Long,
  val connectionTimeout: Int,
  val readTimeout: Int,
) {
  val started = AtomicBoolean(false)
  val stopped = AtomicBoolean(false)
  private val stopEmitted = AtomicBoolean(false)
  @Volatile var connection: HttpURLConnection? = null

  fun markStopEmitted(): Boolean = stopEmitted.compareAndSet(false, true)
}

/** Emits events as maps whose `id` is the task id, with `type` in start/response/progress/completed/error/fail/stop. */
class Downloader(private val sendEvent: (String, WritableMap) -> Unit) {
  private val tasks = ConcurrentHashMap<String, DownloadTask>()
  private val executor = Executors.newCachedThreadPool { runnable ->
    Thread(runnable, "Downloader").apply { priority = Thread.NORM_PRIORITY - 1 }
  }

  fun create(options: ReadableMap): String {
    val url = options.getString("url")?.takeIf { it.isNotEmpty() } ?: throw IllegalArgumentException("url is required")
    val path = options.getString("path")?.takeIf { it.isNotEmpty() } ?: throw IllegalArgumentException("path is required")
    val method = (options.getString("method") ?: "get").uppercase()
    val headers = mutableMapOf<String, String>()
    options.getMap("headers")?.let { map ->
      val iterator = map.keySetIterator()
      while (iterator.hasNextKey()) {
        val key = iterator.nextKey()
        map.getString(key)?.let { headers[key] = it }
      }
    }
    val progressInterval = options.optPositiveMillis("progressInterval", DEFAULT_PROGRESS_INTERVAL_MS).toLong() * 1_000_000L
    val connectionTimeout = options.optPositiveMillis("connectionTimeout", DEFAULT_TIMEOUT_MS)
    val readTimeout = options.optPositiveMillis("readTimeout", DEFAULT_TIMEOUT_MS)
    val task = DownloadTask(
      UUID.randomUUID().toString(),
      url,
      localFile(path),
      method,
      headers,
      progressInterval,
      connectionTimeout,
      readTimeout,
    )
    tasks[task.id] = task
    return task.id
  }

  fun start(id: String) {
    val task = tasks[id] ?: return
    if (!task.started.compareAndSet(false, true)) return
    if (task.stopped.get()) {
      tasks.remove(id)
      finishStopped(task)
      return
    }
    try {
      executor.execute { run(task) }
    } catch (error: Exception) {
      tasks.remove(id)
      throw error
    }
  }

  fun stop(id: String) {
    val task = tasks[id] ?: return
    task.stopped.set(true)
    if (!task.started.get()) {
      tasks.remove(id)
      finishStopped(task)
      return
    }
    task.connection?.disconnect()
  }

  fun close() {
    tasks.keys.forEach(::stop)
    executor.shutdownNow()
  }

  private fun localFile(path: String): File {
    val uri = Uri.parse(path)
    return when (uri.scheme) {
      null -> File(path)
      "file" -> File(uri.path ?: throw IllegalArgumentException("Invalid file URI"))
      else -> throw IllegalArgumentException("Unsupported URI scheme: ${uri.scheme}")
    }
  }

  private fun emit(task: DownloadTask, type: String, fill: WritableMap.() -> Unit = {}) {
    sendEvent(EVENT_NAME, Arguments.createMap().apply {
      putString("id", task.id)
      putString("type", type)
      fill()
    })
  }

  private fun run(task: DownloadTask) {
    try {
      if (task.stopped.get()) return finishStopped(task)
      emit(task, "start")
      val connection = (URL(task.url).openConnection() as HttpURLConnection).apply {
        requestMethod = task.method
        connectTimeout = task.connectionTimeout
        readTimeout = task.readTimeout
        instanceFollowRedirects = true
        task.headers.forEach { (key, value) -> setRequestProperty(key, value) }
      }
      task.connection = connection
      if (task.stopped.get()) {
        connection.disconnect()
        return finishStopped(task)
      }
      val status = connection.responseCode
      val message = connection.responseMessage ?: ""
      val responseHeaders = responseHeaders(connection)
      emit(task, "response") {
        putInt("statusCode", status)
        putString("statusMessage", message)
        putMap("headers", responseHeaders)
      }
      if (status !in 200..299) {
        val body = connection.errorStream?.use { it.readBytes().take(MAX_ERROR_BODY).toByteArray().toString(Charsets.UTF_8) } ?: ""
        connection.disconnect()
        emit(task, "fail") {
          putInt("statusCode", status)
          putString("statusMessage", message)
          putString("body", body)
          putMap("headers", responseHeaders)
        }
        return
      }
      val total = connection.contentLengthLong.coerceAtLeast(0L)
      task.file.parentFile?.mkdirs()
      var downloaded = 0L
      val startTime = System.nanoTime()
      var lastEmit = 0L
      var lastBytes = 0L
      var lastTime = startTime
      connection.inputStream.use { input ->
        task.file.outputStream().use { output ->
          val buffer = ByteArray(BUFFER_SIZE)
          while (true) {
            if (task.stopped.get()) throw StoppedException()
            val read = input.read(buffer)
            if (read < 0) break
            output.write(buffer, 0, read)
            downloaded += read
            val now = System.nanoTime()
            if (now - lastEmit >= task.progressInterval) {
              val bytesPerSecond = ((downloaded - lastBytes) * 1_000_000_000.0 / (now - lastTime).coerceAtLeast(1)).toLong()
              lastEmit = now
              lastBytes = downloaded
              lastTime = now
              emitProgress(task, downloaded, total, bytesPerSecond)
            }
          }
        }
      }
      connection.disconnect()
      val elapsed = (System.nanoTime() - startTime).coerceAtLeast(1)
      emitProgress(task, downloaded, total, (downloaded * 1_000_000_000.0 / elapsed).toLong())
      emit(task, "completed")
    } catch (error: Exception) {
      if (task.stopped.get() || error is StoppedException) {
        task.file.delete()
        finishStopped(task)
      } else {
        task.file.delete()
        emit(task, "error") { putString("message", error.message ?: error.javaClass.simpleName) }
      }
    } finally {
      task.connection = null
      tasks.remove(task.id)
    }
  }

  private fun finishStopped(task: DownloadTask) {
    if (task.markStopEmitted()) emit(task, "stop")
  }

  private fun emitProgress(task: DownloadTask, downloaded: Long, total: Long, bytesPerSecond: Long) = emit(task, "progress") {
    putDouble("downloaded", downloaded.toDouble())
    putDouble("total", total.toDouble())
    putDouble("bytesPerSecond", bytesPerSecond.toDouble())
  }

  private fun responseHeaders(connection: HttpURLConnection): WritableMap = Arguments.createMap().apply {
    connection.headerFields.forEach { (key, values) ->
      if (key != null) putString(key.lowercase(), values.joinToString(", "))
    }
  }

  private class StoppedException : IOException("stopped")

  companion object {
    const val EVENT_NAME = "UtilsDownloader"
    private const val DEFAULT_TIMEOUT_MS = 30_000
    private const val DEFAULT_PROGRESS_INTERVAL_MS = 200
    private const val BUFFER_SIZE = 64 * 1024
    private const val MAX_ERROR_BODY = 64 * 1024

    private fun ReadableMap.optPositiveMillis(key: String, default: Int): Int {
      if (!hasKey(key) || isNull(key)) return default
      val value = getDouble(key).toLong()
      return if (value > 0) value.coerceAtMost(Int.MAX_VALUE.toLong()).toInt() else default
    }
  }
}
