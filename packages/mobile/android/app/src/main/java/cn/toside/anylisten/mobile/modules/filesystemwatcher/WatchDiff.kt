package cn.toside.anylisten.mobile.modules.filesystemwatcher

internal data class FileMetadata(val modified: Long, val size: Long, val name: String)
internal data class FileChange(val action: String, val path: String, val metadata: FileMetadata? = null)

internal fun watchDiff(previous: Map<String, FileMetadata>, current: Map<String, FileMetadata>): List<FileChange> {
  val changes = mutableListOf<FileChange>()
  previous.forEach { (path, metadata) ->
    val next = current[path]
    if (next == null) changes.add(FileChange("unlink", path))
    else if (metadata.modified != next.modified || metadata.size != next.size) changes.add(FileChange("change", path, next))
  }
  current.forEach { (path, metadata) ->
    if (!previous.containsKey(path)) changes.add(FileChange("add", path, metadata))
  }
  return changes
}
