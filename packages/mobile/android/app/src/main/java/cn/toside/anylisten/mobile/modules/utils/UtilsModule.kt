package cn.toside.anylisten.mobile.modules.utils

import cn.toside.anylisten.mobile.modules.NativeUtilsSpec
import cn.toside.anylisten.mobile.modules.boundedExecutor
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.util.concurrent.RejectedExecutionException
import java.util.concurrent.ThreadPoolExecutor

class UtilsModule(context: ReactApplicationContext) : NativeUtilsSpec(context) {
  private val backgroundTimeout = BackgroundTimeout(context, ::sendEvent)
  private val downloader = Downloader(::sendEvent)
  private val zlibExecutor: ThreadPoolExecutor = boundedExecutor(ZLIB_THREADS, MAX_QUEUED_TASKS, "Utils-Zlib")
  private val decodeExecutor: ThreadPoolExecutor = boundedExecutor(DECODE_THREADS, MAX_QUEUED_TASKS, "Utils-Decode")

  override fun createTimer(delayMs: Double, repeating: Boolean): String =
    backgroundTimeout.schedule(delayMs, repeating)

  override fun clearTimer(id: String) = backgroundTimeout.clearTimer(id)

  override fun clearAllTimers() = backgroundTimeout.clearAll()

  override fun acknowledge(id: String) = backgroundTimeout.acknowledge(id)

  override fun createDownload(options: ReadableMap): String = downloader.create(options)

  override fun startDownload(id: String) = downloader.start(id)

  override fun stopDownload(id: String) = downloader.stop(id)

  override fun deflate(data: String, encoding: String, finishFlush: String, promise: Promise) = runZlib(promise) {
    ZlibCodec.compress(data, encoding, finishFlush, gzip = false)
  }

  override fun inflate(data: String, encoding: String, finishFlush: String, promise: Promise) = runZlib(promise) {
    ZlibCodec.decompress(data, encoding, finishFlush, gzip = false)
  }

  override fun gzip(data: String, encoding: String, finishFlush: String, promise: Promise) = runZlib(promise) {
    ZlibCodec.compress(data, encoding, finishFlush, gzip = true)
  }

  override fun gunzip(data: String, encoding: String, finishFlush: String, promise: Promise) = runZlib(promise) {
    ZlibCodec.decompress(data, encoding, finishFlush, gzip = true)
  }

  override fun decodeString(data: String, promise: Promise) {
    try {
      decodeExecutor.execute {
        try {
          promise.resolve(CharsetCodec.decodeBase64(data))
        } catch (error: Exception) {
          promise.reject("E_DECODE_STRING", error.message ?: "Text decoding failed", error)
        }
      }
    } catch (error: RejectedExecutionException) {
      promise.reject("E_DECODE_STRING", "Utils module is no longer available", error)
    }
  }

  override fun invalidate() {
    backgroundTimeout.close()
    downloader.close()
    zlibExecutor.shutdown()
    decodeExecutor.shutdown()
    super.invalidate()
  }

  private fun runZlib(promise: Promise, operation: () -> String) {
    try {
      zlibExecutor.execute {
        try {
          promise.resolve(operation())
        } catch (error: Exception) {
          promise.reject("E_ZLIB", error.message ?: "Compression operation failed", error)
        }
      }
    } catch (error: RejectedExecutionException) {
      promise.reject("E_ZLIB", "Utils module is no longer available", error)
    }
  }

  private fun sendEvent(eventName: String, payload: WritableMap) {
    if (!reactApplicationContext.hasActiveReactInstance()) return
    reactApplicationContext
      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
      .emit(eventName, payload)
  }

  private companion object {
    private const val ZLIB_THREADS = 2
    private const val DECODE_THREADS = 1
    private const val MAX_QUEUED_TASKS = 2
  }
}
