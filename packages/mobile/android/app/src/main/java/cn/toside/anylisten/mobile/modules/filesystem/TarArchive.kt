package cn.toside.anylisten.mobile.modules.filesystem

import android.content.ContentResolver
import androidx.documentfile.provider.DocumentFile
import org.apache.commons.compress.archivers.tar.TarArchiveEntry
import org.apache.commons.compress.archivers.tar.TarArchiveInputStream
import org.apache.commons.compress.archivers.tar.TarArchiveOutputStream
import java.io.File
import java.io.FileOutputStream
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.nio.charset.StandardCharsets
import java.util.Date

internal data class TarEntry(
  val name: String,
  val size: Long,
  val isDirectory: Boolean,
  val isFile: Boolean,
)

/**
 * Streaming tar reader backed by Apache Commons Compress.
 *
 * Unsupported entry types (symbolic links, hard links, devices, sparse files) are rejected
 * instead of being silently extracted.
 */
internal class TarReader(input: InputStream) {
  private val archive = TarArchiveInputStream(input, StandardCharsets.UTF_8.name())
  private var entrySize = 0L

  fun readEntry(): TarEntry? {
    while (true) {
      val entry = archive.nextEntry ?: return null
      if (!entry.isDirectory && !entry.isFile) throw IOException("Unsupported tar entry type: ${entry.name}")
      if (entry.isSparse) throw IOException("Sparse tar entries are not supported")
      val name = sanitizeName(entry.name)
      if (name == null) {
        if (entry.isFile) skipEntryData(entry.size)
        continue
      }
      entrySize = if (entry.isFile) entry.size else 0
      return TarEntry(name = name, size = entrySize, isDirectory = entry.isDirectory, isFile = entry.isFile)
    }
  }

  fun copyEntryData(output: OutputStream, maxBytes: Long): Long {
    if (entrySize > maxBytes) throw IOException("Tar entry exceeds the size limit")
    var copied = 0L
    val buffer = ByteArray(COPY_BUFFER_SIZE)
    while (copied < entrySize) {
      val count = archive.read(buffer, 0, minOf(buffer.size.toLong(), entrySize - copied).toInt())
      if (count < 0) throw IOException("Truncated tar entry")
      copied += count
      output.write(buffer, 0, count)
    }
    return copied
  }

  private fun skipEntryData(size: Long) {
    var remaining = size
    val buffer = ByteArray(COPY_BUFFER_SIZE)
    while (remaining > 0) {
      val count = archive.read(buffer, 0, minOf(buffer.size.toLong(), remaining).toInt())
      if (count < 0) throw IOException("Truncated tar entry")
      remaining -= count
    }
  }

  private fun sanitizeName(rawName: String): String? {
    val normalized = rawName.replace('\\', '/')
    if (normalized.startsWith('/')) throw IOException("Absolute tar entry path is not allowed")
    val segments = normalized.split('/').filter { it.isNotEmpty() && it != "." }
    if (segments.any { it == ".." }) throw IOException("Tar entry path escapes the destination directory")
    val name = segments.joinToString("/")
    if (name.isEmpty()) return null
    if (name.length > MAX_NAME_LENGTH) throw IOException("Tar entry name is too long")
    return name
  }
}

/**
 * Tar writer backed by Apache Commons Compress. Entries are stored without a leading directory wrapper.
 */
internal class TarWriter(output: OutputStream) {
  private val archive = TarArchiveOutputStream(output).apply {
    setLongFileMode(TarArchiveOutputStream.LONGFILE_POSIX)
    setBigNumberMode(TarArchiveOutputStream.BIGNUMBER_POSIX)
    setAddPaxHeadersForNonAsciiNames(true)
  }

  fun writeDirectory(name: String, lastModified: Long) {
    val entryName = if (name.endsWith('/')) name else "$name/"
    writeHeader(entryName, 0, DIRECTORY_MODE, lastModified)
    archive.closeArchiveEntry()
  }

  fun writeFile(name: String, size: Long, lastModified: Long, writeContent: (OutputStream) -> Unit) {
    if (size < 0) throw IOException("Invalid tar entry size: $name")
    writeHeader(name, size, FILE_MODE, lastModified)
    writeContent(archive)
    archive.closeArchiveEntry()
  }

  fun finish() {
    archive.finish()
  }

  private fun writeHeader(name: String, size: Long, mode: Int, lastModified: Long) {
    val entry = TarArchiveEntry(name)
    entry.setSize(size)
    entry.setMode(mode)
    entry.setModTime(Date(lastModified))
    archive.putArchiveEntry(entry)
  }
}

/**
 * Writes extracted tar entries below either a local directory or a SAF document tree.
 */
internal class TarExtractDestination(
  private val resolver: ContentResolver,
  private val localRoot: File?,
  private val documentRoot: DocumentFile?,
) {
  private val directories = mutableMapOf<String, DocumentFile>()

  fun ensureDirectory(path: String) {
    val segments = splitPath(path)
    if (segments.isEmpty()) return
    localRoot?.let { root ->
      val target = File(root, segments.joinToString("/"))
      if (!target.isDirectory && !target.mkdirs() && !target.isDirectory) {
        throw IOException("Unable to create directory: $path")
      }
      return
    }
    var current = documentRoot ?: throw IOException("Tar destination is unavailable")
    var key = ""
    for (segment in segments) {
      key = if (key.isEmpty()) segment else "$key/$segment"
      current = directories[key] ?: run {
        val existing = current.findFile(segment)
        when {
          existing == null -> current.createDirectory(segment) ?: throw IOException("Unable to create directory: $path")
          existing.isDirectory -> existing
          else -> throw IOException("Path exists and is not a directory: $path")
        }
      }.also { directories[key] = it }
    }
  }

  fun openFile(path: String): OutputStream {
    val segments = splitPath(path)
    if (segments.isEmpty()) throw IOException("Invalid tar entry name: $path")
    ensureDirectory(segments.dropLast(1).joinToString("/"))
    localRoot?.let { root ->
      val target = File(root, segments.joinToString("/"))
      target.parentFile?.let { parent ->
        if (!parent.isDirectory && !parent.mkdirs() && !parent.isDirectory) {
          throw IOException("Unable to create directory: ${parent.path}")
        }
      }
      return FileOutputStream(target, false)
    }
    var current = documentRoot ?: throw IOException("Tar destination is unavailable")
    var key = ""
    for (segment in segments.dropLast(1)) {
      key = if (key.isEmpty()) segment else "$key/$segment"
      current = directories[key] ?: throw IOException("Tar destination directory is unavailable: $path")
    }
    val name = segments.last()
    val existing = current.findFile(name)
    if (existing?.isDirectory == true) throw IOException("Path exists and is a directory: $path")
    val document = existing ?: current.createFile("application/octet-stream", name)
      ?: throw IOException("Unable to create file: $path")
    return resolver.openOutputStream(document.uri, "wt") ?: throw IOException("Unable to open file for writing: $path")
  }

  private fun splitPath(path: String): List<String> =
    path.replace('\\', '/').split('/').filter { it.isNotEmpty() && it != "." }
}

private const val COPY_BUFFER_SIZE = 32 * 1024
private const val MAX_NAME_LENGTH = 4096
private const val FILE_MODE = 420 // 0644
private const val DIRECTORY_MODE = 493 // 0755

