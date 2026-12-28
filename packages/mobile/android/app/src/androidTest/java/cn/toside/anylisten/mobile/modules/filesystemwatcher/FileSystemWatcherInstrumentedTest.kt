package cn.toside.anylisten.mobile.modules.filesystemwatcher

import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import android.net.Uri
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Callback
import com.facebook.react.bridge.PromiseImpl
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.io.File
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit
import org.junit.After
import org.junit.Assert.*
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.mockito.Mockito

@RunWith(AndroidJUnit4::class)
class FileSystemWatcherInstrumentedTest {
  private val events = LinkedBlockingQueue<Map<String, Any?>>()
  private lateinit var directory: File
  private lateinit var module: FileSystemWatcherModule

  @Before fun setUp() {
    val context = InstrumentationRegistry.getInstrumentation().targetContext
    directory = File(context.cacheDir, "watcher-test-${System.nanoTime()}").apply { mkdirs() }
    val reactContext = Mockito.mock(ReactApplicationContext::class.java)
    Mockito.`when`(reactContext.contentResolver).thenReturn(context.contentResolver)
    val emitter = DeviceEventManagerModule.RCTDeviceEventEmitter { _, data ->
      events.add((data as ReadableMap).toHashMap())
    }
    Mockito.`when`(reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)).thenReturn(emitter)
    module = FileSystemWatcherModule(reactContext)
  }

  @After fun tearDown() {
    module.invalidate()
    directory.deleteRecursively()
  }

  private fun promise(result: (Any?) -> Unit = {}) = PromiseImpl(
    Callback { args -> result(args.firstOrNull()) },
    Callback { args -> throw AssertionError("Native promise rejected: ${args.toList()}") },
  )

  private fun create(polling: Boolean = false, depth: Int = -1, atomic: Int = 0, filter: List<String> = emptyList(), dir: String = directory.absolutePath, ignorePermissions: Boolean = false): String {
    val options = Arguments.createMap().apply {
      putDouble("depth", depth.toDouble())
      putBoolean("persistent", true)
      putBoolean("polling", polling)
      putDouble("pollingInterval", 100.0)
      putBoolean("ignorePermissionErrors", ignorePermissions)
      putDouble("atomic", atomic.toDouble())
      putArray("filter", Arguments.createArray().apply { filter.forEach { pushString(it) } })
    }
    var id: String? = null
    module.createWatchDir(dir, options, promise { id = it as String })
    return requireNotNull(id)
  }

  private fun next(type: String, path: String? = null): Map<String, Any?> {
    val deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(8)
    while (true) {
      val remaining = deadline - System.nanoTime()
      assertTrue("Timed out waiting for $type $path", remaining > 0)
      val event = events.poll(remaining, TimeUnit.NANOSECONDS) ?: throw AssertionError("Timed out waiting for $type $path")
      assertNotEquals("Watcher error: $event", "error", event["type"])
      if (event["type"] == type && (path == null || event["path"] == path)) return event
    }
  }

  @Test fun nativeEventsStartAfterCreationAndStopAfterClose() {
    val first = File(directory, "first.mp3").apply { writeText("initial") }
    val task = create()
    assertNull(events.poll(300, TimeUnit.MILLISECONDS))
    module.startWatchDir(task, promise())
    val add = next("add", first.absolutePath)
    assertEquals(task, add["taskId"])
    assertEquals(7.0, add["size"])
    next("ready")
    first.appendText(" more")
    next("change", first.absolutePath)
    assertTrue(first.delete())
    next("unlink", first.absolutePath)
    module.closeWatchDir(task, promise())
    events.clear()
    File(directory, "after.mp3").writeText("closed")
    assertNull(events.poll(1500, TimeUnit.MILLISECONDS))
  }

  @Test fun pollingHonorsDepthAndExtensionFilter() {
    val accepted = File(directory, "one.MP3").apply { writeText("one") }
    File(directory, "ignored.txt").writeText("ignored")
    val nested = File(directory, "nested").apply { mkdirs() }
    File(nested, "hidden.mp3").writeText("hidden")
    val task = create(polling = true, depth = 0, filter = listOf("mp3"))
    module.startWatchDir(task, promise())
    next("add", accepted.absolutePath)
    val ready = events.poll(8, TimeUnit.SECONDS) ?: throw AssertionError("No ready event")
    assertEquals("ready", ready["type"])
    accepted.appendText("more")
    next("change", accepted.absolutePath)
    module.closeWatchDir(task, promise())
  }

  @Test fun atomicReplacementEmitsChange() {
    val file = File(directory, "song.mp3").apply { writeText("before") }
    val task = create(atomic = 1000)
    module.startWatchDir(task, promise())
    next("add", file.absolutePath)
    next("ready")
    assertTrue(file.delete())
    assertNull(events.poll(300, TimeUnit.MILLISECONDS))
    file.writeText("replacement")
    next("change", file.absolutePath)
    assertNull(events.poll(1200, TimeUnit.MILLISECONDS))
    module.closeWatchDir(task, promise())
  }

  @Test fun documentTreeScansAndPollsChanges() {
    val context = InstrumentationRegistry.getInstrumentation().targetContext
    val tree = Uri.parse("content://cn.toside.anylisten.mobile.watcher.testprovider/tree/root")
    context.contentResolver.call(tree, "reset", null, null)
    val task = create(dir = tree.toString(), filter = listOf("mp3"))
    module.startWatchDir(task, promise())
    val path = "content://cn.toside.anylisten.mobile.watcher.testprovider/tree/root/document/song"
    assertEquals(4.0, next("add", path)["size"])
    next("ready")
    context.contentResolver.call(tree, "change", null, null)
    assertEquals(8.0, next("change", path)["size"])
    context.contentResolver.call(tree, "remove", null, null)
    next("unlink", path)
    module.closeWatchDir(task, promise())
  }

  @Test fun missingRootDoesNotEmitUnlinksAndRecovers() {
    val file = File(directory, "song.mp3").apply { writeText("before") }
    val moved = File(directory.parentFile, "${directory.name}-moved")
    val task = create(polling = true)
    module.startWatchDir(task, promise())
    next("add", file.absolutePath)
    next("ready")
    try {
      assertTrue(directory.renameTo(moved))
      assertEquals("error", events.poll(8, TimeUnit.SECONDS)?.get("type"))
      assertNull(events.poll(400, TimeUnit.MILLISECONDS))
      assertTrue(moved.renameTo(directory))
      file.appendText("after")
      next("change", file.absolutePath)
      assertNull(events.poll(300, TimeUnit.MILLISECONDS))
    } finally {
      if (moved.exists()) moved.renameTo(directory)
      module.closeWatchDir(task, promise())
    }
  }

  @Test fun replacementWithSameSizeAndTimestampEmitsChange() {
    val file = File(directory, "song.mp3").apply { writeText("before") }
    val task = create()
    module.startWatchDir(task, promise())
    next("add", file.absolutePath)
    next("ready")
    val replacement = File(directory, "replacement.tmp").apply { writeText("after!"); setLastModified(file.lastModified()) }
    assertTrue(replacement.renameTo(file))
    next("change", file.absolutePath)
    module.closeWatchDir(task, promise())
  }

  @Test fun documentPermissionLossPreservesSnapshot() {
    val context = InstrumentationRegistry.getInstrumentation().targetContext
    val tree = Uri.parse("content://cn.toside.anylisten.mobile.watcher.testprovider/tree/root")
    val path = "content://cn.toside.anylisten.mobile.watcher.testprovider/tree/root/document/song"
    context.contentResolver.call(tree, "reset", null, null)
    val task = create(dir = tree.toString(), ignorePermissions = true)
    module.startWatchDir(task, promise())
    next("add", path)
    next("ready")
    context.contentResolver.call(tree, "deny", null, null)
    assertNull(events.poll(500, TimeUnit.MILLISECONDS))
    context.contentResolver.call(tree, "allow", null, null)
    context.contentResolver.call(tree, "change", null, null)
    next("change", path)
    module.closeWatchDir(task, promise())
  }

  @Test fun missingRootDoesNotEmitReady() {
    val task = create(polling = true, dir = File(directory, "missing").absolutePath)
    module.startWatchDir(task, promise())
    assertEquals("error", events.poll(8, TimeUnit.SECONDS)?.get("type"))
    assertNull(events.poll(400, TimeUnit.MILLISECONDS))
    module.closeWatchDir(task, promise())
  }

  @Test fun deepDocumentTreeClosesEachCursorBeforeDescending() {
    val context = InstrumentationRegistry.getInstrumentation().targetContext
    val tree = Uri.parse("content://cn.toside.anylisten.mobile.watcher.testprovider/tree/root")
    context.contentResolver.call(tree, "reset", null, null)
    context.contentResolver.call(tree, "deep", null, null)
    val task = create(dir = tree.toString())
    module.startWatchDir(task, promise())
    next("add", "content://cn.toside.anylisten.mobile.watcher.testprovider/tree/root/document/song")
    next("ready")
    module.closeWatchDir(task, promise())
    val stats = context.contentResolver.call(tree, "stats", null, null)
    assertEquals(1, stats?.getInt("peakCursors"))
  }

  @Test fun taskCountIsBoundedAndClosingFreesCapacity() {
    val ids = (1..32).map { create() }
    val options = Arguments.createMap().apply {
      putDouble("depth", 0.0)
      putBoolean("persistent", true)
      putBoolean("polling", true)
      putDouble("pollingInterval", 100.0)
      putBoolean("ignorePermissionErrors", false)
      putDouble("atomic", 0.0)
      putArray("filter", Arguments.createArray())
    }
    val rejected = Mockito.mock(com.facebook.react.bridge.Promise::class.java)
    module.createWatchDir(directory.absolutePath, options, rejected)
    Mockito.verify(rejected).reject(Mockito.eq("E_WATCHER"), Mockito.contains("Too many watcher tasks"), Mockito.any(Exception::class.java))
    module.closeWatchDir(ids.first(), promise())
    val replacement = create()
    module.closeWatchDir(replacement, promise())
    ids.drop(1).forEach { module.closeWatchDir(it, promise()) }
  }
}
