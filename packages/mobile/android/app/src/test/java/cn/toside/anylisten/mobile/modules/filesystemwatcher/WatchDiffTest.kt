package cn.toside.anylisten.mobile.modules.filesystemwatcher

import org.junit.Assert.assertEquals
import org.junit.Test

class WatchDiffTest {
  private val first = FileMetadata(10, 100, "first.mp3")
  private val second = FileMetadata(20, 200, "second.mp3")

  @Test fun initialSnapshotEmitsAdds() {
    assertEquals(listOf(FileChange("add", "/first.mp3", first)), watchDiff(emptyMap(), mapOf("/first.mp3" to first)))
  }

  @Test fun detectsChangesAndRemovalsAndAdditions() {
    val updated = first.copy(modified = 11)
    val previous = linkedMapOf("/first.mp3" to first, "/second.mp3" to second)
    val current = linkedMapOf("/first.mp3" to updated, "/third.mp3" to second)
    assertEquals(listOf(FileChange("change", "/first.mp3", updated), FileChange("unlink", "/second.mp3"),
      FileChange("add", "/third.mp3", second)), watchDiff(previous, current))
  }

  @Test fun sizeChangeIsDetectedButNameChangeAloneIsNot() {
    assertEquals(listOf(FileChange("change", "/first.mp3", first.copy(size = 101))),
      watchDiff(mapOf("/first.mp3" to first), mapOf("/first.mp3" to first.copy(size = 101))))
    assertEquals(emptyList<FileChange>(), watchDiff(mapOf("/first.mp3" to first), mapOf("/first.mp3" to first.copy(name = "other"))))
  }
}
