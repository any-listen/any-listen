package cn.toside.anylisten.mobile.modules.utils

import android.os.Process
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import java.util.UUID
import java.util.concurrent.ScheduledFuture
import java.util.concurrent.ScheduledThreadPoolExecutor
import java.util.concurrent.TimeUnit

private data class TimeoutEntry(
  val repeating: Boolean,
  var future: ScheduledFuture<*>? = null,
  var eventPending: Boolean = false,
)

class BackgroundTimeout(
  private val reactContext: ReactApplicationContext,
  private val sendEvent: (String, WritableMap) -> Unit,
) {
  private val lock = Any()
  private val timers = mutableMapOf<String, TimeoutEntry>()
  private val scheduler = ScheduledThreadPoolExecutor(1) { runnable ->
    Thread(runnable, "BackgroundTimeout").apply { priority = Process.THREAD_PRIORITY_BACKGROUND }
  }.apply {
    removeOnCancelPolicy = true
    setExecuteExistingDelayedTasksAfterShutdownPolicy(false)
    setContinueExistingPeriodicTasksAfterShutdownPolicy(false)
  }

  fun schedule(delayMs: Double, repeating: Boolean): String {
    val id = UUID.randomUUID().toString()
    val delay = normalizeDelay(delayMs, repeating)
    synchronized(lock) {
      val entry = TimeoutEntry(repeating)
      val task = Runnable { dispatch(id, entry) }
      entry.future = if (repeating) {
        scheduler.scheduleWithFixedDelay(task, delay, delay, TimeUnit.MILLISECONDS)
      } else {
        scheduler.schedule(task, delay, TimeUnit.MILLISECONDS)
      }
      timers[id] = entry
    }
    return id
  }

  fun clearTimer(id: String) {
    synchronized(lock) { timers.remove(id)?.future?.cancel(false) }
  }

  fun clearAll() {
    synchronized(lock) {
      timers.values.forEach { it.future?.cancel(false) }
      timers.clear()
    }
  }

  fun acknowledge(id: String) {
    synchronized(lock) { timers[id]?.eventPending = false }
  }

  fun close() {
    clearAll()
    scheduler.shutdownNow()
  }

  private fun dispatch(id: String, entry: TimeoutEntry) {
    if (!reactContext.hasActiveReactInstance()) return
    val shouldEmit = synchronized(lock) {
      if (timers[id] !== entry) return
      if (entry.repeating && entry.eventPending) return
      if (!entry.repeating) timers.remove(id) else entry.eventPending = true
      true
    }
    if (!shouldEmit) return

    val payload = Arguments.createMap().apply { putString("id", id) }
    sendEvent(EVENT_NAME, payload)
  }

  private fun normalizeDelay(delayMs: Double, repeating: Boolean): Long {
    val minimum = if (repeating) 1L else 0L
    if (!delayMs.isFinite()) return minimum
    return delayMs.toLong().coerceIn(minimum, MAX_DELAY_MS)
  }

  private companion object {
    private const val EVENT_NAME = "UtilsBackgroundTimer"
    const val MAX_DELAY_MS = 2_147_483_647L
  }
}
