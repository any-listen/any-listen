package cn.toside.anylisten.mobile.modules.proxyserver

import cn.toside.anylisten.mobile.modules.NativeProxyServerSpec
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.ReadableMap
import java.io.File
import java.util.concurrent.ArrayBlockingQueue
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.RejectedExecutionException
import java.util.concurrent.ThreadPoolExecutor
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

class ProxyServerModule(context: ReactApplicationContext) : NativeProxyServerSpec(context) {
  private val lifecycleLock = Any()
  private val executor = createExecutor(1, 64)
  private val pending = ConcurrentHashMap.newKeySet<Pending>()
  @Volatile private var probeExecutor: ThreadPoolExecutor? = null
  @Volatile private var invalidated = false
  @Volatile
  private var server: ProxyServer? = null

  private class Pending(val promise: Promise, val onFinish: () -> Unit) {
    val finished = AtomicBoolean(false)
    fun resolve(value: Any?) {
      if (finished.compareAndSet(false, true)) {
        onFinish()
        promise.resolve(value)
      }
    }
    fun reject(message: String, error: Exception? = null) {
      if (finished.compareAndSet(false, true)) {
        onFinish()
        promise.reject("E_PROXY_SERVER", message, error)
      }
    }
  }

  private fun createExecutor(threads: Int, queueSize: Int): ThreadPoolExecutor = ThreadPoolExecutor(
    threads, threads, 0, TimeUnit.MILLISECONDS, ArrayBlockingQueue(queueSize), ThreadPoolExecutor.AbortPolicy(),
  )

  override fun init(
    cacheDir: String,
    path: String,
    allowedExtensions: ReadableArray,
    excludedRequestHeaders: ReadableArray,
    excludedResponseHeaders: ReadableArray,
    config: ReadableMap,
    promise: Promise,
  ) {
    val extensions: List<String>
    val requestHeaders: List<String>
    val responseHeaders: List<String>
    val nativeConfig: ProxyServerConfig
    val probeThreads: Int
    val probeQueue: Int
    try {
      extensions = allowedExtensions.toStrings()
      requestHeaders = excludedRequestHeaders.toStrings()
      responseHeaders = excludedResponseHeaders.toStrings()
      nativeConfig = ProxyServerConfig(
        config.integer("maxCacheBodyBytes"), config.integer("maxConnections").toIntExact(),
        config.integer("headerTimeoutMs").toIntExact(), config.integer("resourceTtlMs"),
        config.integer("maxResources").toIntExact(), config.getString("tempFileExtension"),
        config.integer("startPort").toIntExact(), config.integer("startAttempts").toIntExact(),
        config.integer("cacheMaxAgeSeconds"),
      )
      probeThreads = config.integer("maxConcurrentProbes").toIntExact()
      probeQueue = config.integer("maxQueuedProbes").toIntExact()
    } catch (error: Exception) {
      promise.reject("E_PROXY_SERVER", error.message ?: "Invalid proxy configuration", error)
      return
    }
    runAsync(promise) {
      require(probeThreads in 1..128 && probeQueue in 1..10000) { "Invalid probe executor limits" }
      synchronized(lifecycleLock) {
        check(!invalidated && server == null) { "Proxy server is unavailable or already initialized" }
        val instance = ProxyServer(File(cacheDir), path, extensions, requestHeaders, responseHeaders, nativeConfig)
        try {
          val host = instance.start()
          probeExecutor = createExecutor(probeThreads, probeQueue)
          server = instance
          host
        } catch (error: Exception) {
          instance.close()
          throw error
        }
      }
    }
  }

  override fun add(
    name: String,
    url: String,
    headerNames: ReadableArray,
    headerValues: ReadableArray,
    cache: Boolean,
    timeout: Double,
    promise: Promise,
  ) {
    val names: List<String>
    val values: List<String>
    val instance: ProxyServer
    val probes: ThreadPoolExecutor
    val token: Any
    try {
      names = headerNames.toStrings()
      values = headerValues.toStrings()
      require(names.size == values.size) { "Header names and values must match" }
      require(timeout.isFinite() && timeout >= 1 && timeout <= Int.MAX_VALUE && timeout % 1.0 == 0.0) { "Invalid timeout" }
      instance = requireServer()
      probes = checkNotNull(probeExecutor) { "Proxy server is not initialized" }
      token = instance.reserve(name)
    } catch (error: Exception) {
      promise.reject("E_PROXY_SERVER", error.message ?: "Invalid proxy resource", error)
      return
    }
    runAsync(promise, probes, { instance.cancel(name, token) }) {
      instance.addReserved(name, url, names.zip(values).toMap(), cache, timeout.toInt(), token)
      null
    }
  }

  override fun remove(name: String, promise: Promise) = runAsync(promise) {
    requireServer().remove(name)
    null
  }

  override fun getCacheSize(promise: Promise) = runAsync(promise) { requireServer().cacheSize().toDouble() }

  override fun clearCache(promise: Promise) = runAsync(promise) {
    requireServer().clearCache()
    null
  }

  private fun requireServer(): ProxyServer = checkNotNull(server) { "Proxy server is not initialized" }

  private fun ReadableArray.toStrings(): List<String> = (0 until size()).map { requireNotNull(getString(it)) }

  private fun ReadableMap.integer(key: String): Long {
    val value = getDouble(key)
    require(value.isFinite() && value >= 0 && value <= 9007199254740991.0 && value % 1.0 == 0.0) { "Invalid $key" }
    return value.toLong()
  }

  private fun Long.toIntExact(): Int {
    require(this <= Int.MAX_VALUE) { "Value exceeds integer limit" }
    return toInt()
  }

  private fun runAsync(
    promise: Promise,
    target: ThreadPoolExecutor = executor,
    onFinish: () -> Unit = {},
    action: () -> Any?,
  ) {
    val task = Pending(promise, onFinish)
    synchronized(lifecycleLock) {
      if (invalidated) {
        task.reject("Proxy server module is unavailable")
        return
      }
      pending.add(task)
      try {
        target.execute {
          try {
            if (!task.finished.get()) task.resolve(action())
          } catch (error: Exception) {
            task.reject(error.message ?: "Proxy server operation failed", error)
          } finally {
            pending.remove(task)
          }
        }
      } catch (error: RejectedExecutionException) {
        pending.remove(task)
        task.reject("Proxy server queue is full or unavailable", error)
      }
    }
  }

  override fun invalidate() {
    synchronized(lifecycleLock) {
      invalidated = true
      pending.forEach { it.reject("Proxy server module is unavailable") }
      pending.clear()
      probeExecutor?.shutdownNow()
      executor.shutdownNow()
      try { server?.close() } catch (_: Exception) { }
      server = null
    }
    super.invalidate()
  }
}
