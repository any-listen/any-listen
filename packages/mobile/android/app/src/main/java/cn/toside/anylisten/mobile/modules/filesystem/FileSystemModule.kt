package cn.toside.anylisten.mobile.modules.filesystem

import cn.toside.anylisten.mobile.modules.NativeFileSystemSpec
import cn.toside.anylisten.mobile.modules.boundedExecutor
import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Environment
import android.system.Os
import android.system.OsConstants
import android.provider.DocumentsContract
import android.util.Base64
import android.webkit.MimeTypeMap
import androidx.documentfile.provider.DocumentFile
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.WritableMap
import org.apache.commons.compress.compressors.gzip.GzipCompressorInputStream
import java.io.ByteArrayOutputStream
import java.io.BufferedReader
import java.io.BufferedInputStream
import java.io.BufferedOutputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.FilterOutputStream
import java.io.IOException
import java.io.InputStream
import java.io.InputStreamReader
import java.io.OutputStream
import java.io.RandomAccessFile
import java.security.KeyFactory
import java.security.MessageDigest
import java.security.Signature
import java.security.interfaces.RSAPublicKey
import java.security.spec.X509EncodedKeySpec
import java.util.ArrayDeque
import java.util.concurrent.ThreadPoolExecutor
import java.util.zip.GZIPInputStream
import java.util.zip.GZIPOutputStream

private data class FileEntry(val file: File? = null, val document: DocumentFile? = null) {
  val exists: Boolean get() = file?.exists() ?: document?.exists() == true
  val isDirectory: Boolean get() = file?.isDirectory ?: document?.isDirectory == true
  val isFile: Boolean get() = file?.isFile ?: document?.isFile == true
  val uri: Uri? get() = document?.uri
}

private data class PickerRequest(
  val promise: Promise,
  val isTree: Boolean,
  val persist: Boolean = false,
  val destination: String? = null,
  val encoding: String = "utf-8",
  val asList: Boolean = false,
)

class FileSystemModule(context: ReactApplicationContext) : NativeFileSystemSpec(context), ActivityEventListener {
  private val appContext = context
  private val ioExecutor: ThreadPoolExecutor = boundedExecutor(IO_THREADS, MAX_QUEUED_TASKS, "FileSystem-IO")
  private val pickerLock = Any()
  private var pickerRequest: PickerRequest? = null

  init {
    appContext.addActivityEventListener(this)
  }

  override fun getTypedExportedConstants(): MutableMap<String, Any> = mutableMapOf(
    "CacheDir" to appContext.cacheDir.absolutePath,
    "DatabaseDir" to appContext.getDatabasePath("FileAccessProbe").parentFile!!.absolutePath,
    "DocumentDir" to appContext.filesDir.absolutePath,
    "MainBundleDir" to appContext.applicationInfo.dataDir,
    "SDCardDir" to Environment.getExternalStorageDirectory().absolutePath,
  )

  override fun getExternalStoragePaths(is_removable: Boolean, promise: Promise) = runAsync(promise) {
    stringArray(externalStoragePaths().filter { it.second == is_removable }.map { it.first })
  }

  override fun getAllExternalStoragePaths(promise: Promise) = runAsync(promise) {
    stringArray(externalStoragePaths().map { it.first })
  }

  override fun getPersistedUriPermissions(promise: Promise) = runAsync(promise) {
    stringArray(appContext.contentResolver.persistedUriPermissions.map { it.uri.toString() })
  }

  override fun releasePersistableUriPermission(uri: String, promise: Promise) = runAsync(promise) {
    val flags = Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION
    appContext.contentResolver.releasePersistableUriPermission(Uri.parse(uri), flags)
    null
  }

  override fun openDocumentTree(persist: Boolean, promise: Promise) {
    val intent = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).apply {
      addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
      if (persist) addFlags(Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
    }
    launchPicker(intent, PickerRequest(promise, isTree = true, persist = persist))
  }

  override fun openDocument(options: ReadableMap, promise: Promise) {
    val destination = options.getString("toPath")
    val encoding = if (options.hasKey("encoding")) options.getString("encoding") ?: "utf-8" else "utf-8"
    launchPicker(
      createOpenDocumentIntent(options),
      PickerRequest(promise, isTree = false, destination = destination, encoding = encoding)
    )
  }

  override fun openDocuments(options: ReadableMap, promise: Promise) {
    val persist = options.hasKey("persist") && options.getBoolean("persist")
    launchPicker(
      createOpenDocumentIntent(options, persist),
      PickerRequest(promise, isTree = false, persist = persist, asList = true)
    )
  }

  private fun createOpenDocumentIntent(options: ReadableMap, persist: Boolean = false): Intent {
    val mimeTypes = resolveOpenDocumentMimeTypes(options)
    return Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
      addCategory(Intent.CATEGORY_OPENABLE)
      addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
      if (persist) addFlags(Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
      if (mimeTypes.size == 1) type = mimeTypes.first() else {
        type = "*/*"
        putExtra(Intent.EXTRA_MIME_TYPES, mimeTypes.toTypedArray())
      }
      if (options.hasKey("multi") && options.getBoolean("multi")) {
        putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
      }
    }
  }

  override fun ls(path: String, promise: Promise) = runAsync(promise) {
    val entry = resolveEntry(path)
    requireExists(entry, path)
    if (!entry.isDirectory) throw IOException("Not a directory: $path")
    val result = Arguments.createArray()
    if (entry.file != null) {
      val children = entry.file.listFiles() ?: throw IOException("Unable to list directory: $path")
      children.forEach { child -> result.pushMap(fileInfo(FileEntry(file = child), child.absolutePath)) }
    } else {
      val children = entry.document?.listFiles() ?: throw IOException("Unable to list directory: $path")
      children.forEach { child -> result.pushMap(fileInfo(FileEntry(document = child), child.uri.toString())) }
    }
    result
  }

  override fun readFile(path: String, encoding: String, promise: Promise) = runAsync(promise) {
    val bytes = openInput(path).use(::readAll)
    encode(bytes, encoding)
  }

  override fun readLastLines(path: String, lineCount: Double, promise: Promise) = runAsync(promise) {
    require(lineCount.isFinite() && lineCount >= 0) { "Line count must be a non-negative finite number" }
    val count = lineCount.toInt().coerceAtMost(MAX_LAST_LINES)
    if (count == 0) return@runAsync ""

    val entry = resolveEntry(path)
    requireExists(entry, path)
    if (!entry.isFile) throw IOException("Not a file: $path")

    entry.file?.let { readLastLinesFromFile(it, count) }
      ?: openInput(path).use { input -> readLastLinesFromStream(input, count) }
  }

  override fun writeFile(path: String, data: String, encoding: String, promise: Promise) = runAsync(promise) {
    openOutput(path, append = false).use { it.write(decode(data, encoding)) }
    null
  }

  override fun appendFile(path: String, data: String, encoding: String, promise: Promise) = runAsync(promise) {
    openOutput(path, append = true).use { it.write(decode(data, encoding)) }
    null
  }

  override fun mkdir(path: String, promise: Promise) = runAsync(promise) {
    val entry = createEntry(path, directory = true)
    if (!entry.exists && entry.file?.mkdirs() != true) throw IOException("Unable to create directory: $path")
    fileInfo(entry, entry.file?.absolutePath ?: entry.document?.uri.toString())
  }

  override fun stat(path: String, promise: Promise) = runAsync(promise) {
    val entry = resolveEntry(path)
    requireExists(entry, path)
    fileInfo(entry, entry.file?.absolutePath ?: entry.document?.uri.toString())
  }

  override fun exists(path: String, promise: Promise) = runAsync(promise) {
    runCatching { resolveEntry(path).exists }.getOrDefault(false)
  }

  override fun unlink(path: String, promise: Promise) = runAsync(promise) {
    val entry = resolveEntry(path)
    if (!entry.exists) false else deleteRecursively(entry)
  }

  override fun cp(fromPath: String, toPath: String, promise: Promise) = runAsync(promise) {
    openInput(fromPath).use { input -> openOutput(toPath, append = false).use { output -> input.copyTo(output, BUFFER_SIZE) } }
    null
  }

  override fun mv(fromPath: String, toPath: String, promise: Promise) = runAsync(promise) {
    val source = resolveEntry(fromPath)
    requireExists(source, fromPath)
    if (source.file != null && !toPath.startsWith("content://")) {
      val target = localFile(toPath)
      target.parentFile?.let { if (!it.exists() && !it.mkdirs()) throw IOException("Unable to create destination directory") }
      if (source.file.renameTo(target)) return@runAsync true
    }
    if (source.isDirectory) throw IOException("Moving directories is not supported")
    openInput(fromPath).use { input -> openOutput(toPath, append = false).use { output -> input.copyTo(output, BUFFER_SIZE) } }
    if (!deleteRecursively(source)) throw IOException("Copied file but could not remove source")
    true
  }

  override fun rename(fromPath: String, name: String, promise: Promise) = runAsync(promise) {
    validateName(name)
    val source = resolveEntry(fromPath)
    requireExists(source, fromPath)
    source.file?.let { file -> file.renameTo(File(file.parentFile, name)) }
      ?: source.document?.renameTo(name)
      ?: false
  }

  override fun gzipFile(fromPath: String, toPath: String, promise: Promise) = runAsync(promise) {
    openInput(fromPath).use { input ->
      openOutput(toPath, append = false).use { raw ->
        GZIPOutputStream(raw, BUFFER_SIZE).use { gzip -> copyLimited(input, gzip, MAX_FILE_CONTENT_SIZE) }
      }
    }
    null
  }

  override fun unGzipFile(fromPath: String, toPath: String, promise: Promise) = runAsync(promise) {
    openInput(fromPath).use { raw ->
      GZIPInputStream(raw, BUFFER_SIZE).use { gzip ->
        openOutput(toPath, append = false).use { output -> copyLimited(gzip, output, MAX_FILE_CONTENT_SIZE) }
      }
    }
    null
  }

  override fun packTar(fromPath: String, toPath: String, promise: Promise) = runAsync(promise) {
    val source = resolveEntry(fromPath)
    requireExists(source, fromPath)
    ensureTarTargetOutsideSource(source, toPath)
    openOutput(toPath, append = false).use { raw ->
      BufferedOutputStream(raw, BUFFER_SIZE).use { output ->
        val tar = TarWriter(output)
        when {
          source.isDirectory -> addTarDirectory(tar, source, "")
          source.isFile -> addTarFile(tar, source, entryName(source, fromPath))
          else -> throw IOException("Unsupported file type: $fromPath")
        }
        tar.finish()
      }
    }
    null
  }

  override fun unpackTar(fromPath: String, toPath: String, promise: Promise) = runAsync(promise) {
    val destination = resolveTarDestination(toPath)
    val target = TarExtractDestination(appContext.contentResolver, destination.file, destination.document)
    openTarInput(fromPath).use { raw ->
      val tar = TarReader(raw)
      var entryCount = 0
      var totalBytes = 0L
      while (true) {
        val entry = tar.readEntry() ?: break
        entryCount++
        if (entryCount > MAX_TAR_ENTRIES) throw IOException("Tar archive contains too many entries")
        if (entry.isDirectory) {
          target.ensureDirectory(entry.name)
          continue
        }
        if (!entry.isFile) throw IOException("Unsupported tar entry: ${entry.name}")
        if (entry.size > MAX_TAR_ENTRY_SIZE) throw IOException("Tar entry exceeds the size limit: ${entry.name}")
        if (entry.size > MAX_TAR_TOTAL_SIZE - totalBytes) throw IOException("Tar archive exceeds the size limit")
        target.openFile(entry.name).use { output -> totalBytes += tar.copyEntryData(output, MAX_TAR_ENTRY_SIZE) }
      }
    }
    null
  }

  override fun hash(path: String, algorithm: String, promise: Promise) = runAsync(promise) {
    val digestName = HASH_ALGORITHMS[algorithm.lowercase()] ?: throw IllegalArgumentException("Unsupported hash algorithm: $algorithm")
    val digest = MessageDigest.getInstance(digestName)
    openInput(path).use { input ->
      val buffer = ByteArray(BUFFER_SIZE)
      while (true) {
        val count = input.read(buffer)
        if (count < 0) break
        digest.update(buffer, 0, count)
      }
    }
    digest.digest().joinToString("") { byte -> (byte.toInt() and 0xff).toString(16).padStart(2, '0') }
  }

  override fun verifySignatureFile(path: String, publicKey: String, signature: String, promise: Promise) = runAsync(promise) {
    require(publicKey.length <= 16_384) { "Public key is too large" }
    val pem = publicKey.trim()
    val header = "-----BEGIN PUBLIC KEY-----"
    val footer = "-----END PUBLIC KEY-----"
    require(pem.startsWith(header) && pem.endsWith(footer)) { "Expected a PEM public key" }
    val encodedKey = pem.substring(header.length, pem.length - footer.length).filterNot { it.isWhitespace() }
    val key = KeyFactory.getInstance("RSA").generatePublic(X509EncodedKeySpec(Base64.decode(encodedKey, Base64.NO_WRAP)))
      as RSAPublicKey
    val signatureLength = (key.modulus.bitLength() + 7) / 8
    require(signature.length == signatureLength * 2 && signature.all { it in '0'..'9' || it in 'a'..'f' || it in 'A'..'F' }) {
      "Invalid hexadecimal signature"
    }
    val signatureBytes = ByteArray(signatureLength) { index -> signature.substring(index * 2, index * 2 + 2).toInt(16).toByte() }
    val verifier = Signature.getInstance("SHA256withRSA")
    verifier.initVerify(key)
    openInput(path).use { input ->
      val buffer = ByteArray(BUFFER_SIZE)
      while (true) {
        val count = input.read(buffer)
        if (count < 0) break
        verifier.update(buffer, 0, count)
      }
    }
    verifier.verify(signatureBytes)
  }

  override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
    if (requestCode != REQUEST_CODE) return
    val request = synchronized(pickerLock) { pickerRequest.also { pickerRequest = null } } ?: return
    if (resultCode == Activity.RESULT_CANCELED) {
      request.promise.resolve(if (request.asList) Arguments.createArray() else null)
      return
    }
    if (resultCode != Activity.RESULT_OK || data == null) {
      request.promise.reject("E_FILE_PICKER", "Document picker failed")
      return
    }
    val uris = linkedSetOf<Uri>()
    data.data?.let(uris::add)
    data.clipData?.let { clip ->
      for (index in 0 until clip.itemCount) {
        clip.getItemAt(index).uri?.let(uris::add)
      }
    }
    if (uris.isEmpty()) {
      if (request.asList) request.promise.resolve(Arguments.createArray())
      else request.promise.reject("E_FILE_PICKER", "Document picker returned no URI")
      return
    }
    if (request.isTree) {
      val uri = uris.first()
      runAsync(request.promise) {
        if (request.persist) {
          val flags = data.flags and (Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
          appContext.contentResolver.takePersistableUriPermission(uri, flags)
        }
        val document = DocumentFile.fromTreeUri(appContext, uri) ?: throw IOException("Invalid document tree")
        fileInfo(FileEntry(document = document), uri.toString())
      }
    } else if (request.asList) {
      val persistFlags = data.flags and (Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
      runAsync(request.promise) {
        if (request.persist) {
          for (uri in uris) {
            runCatching { appContext.contentResolver.takePersistableUriPermission(uri, persistFlags) }
          }
        }
        val result = Arguments.createArray()
        for (uri in uris) {
          val document = DocumentFile.fromSingleUri(appContext, uri) ?: throw IOException("Invalid document URI")
          result.pushMap(fileInfo(FileEntry(document = document), uri.toString()))
        }
        result
      }
    } else {
      val uri = uris.first()
      runAsync(request.promise) {
        val document = DocumentFile.fromSingleUri(appContext, uri) ?: throw IOException("Invalid document URI")
        val name = document.name ?: "document"
        val outputPath = request.destination?.let { joinPath(it, name) }
        if (outputPath != null) {
          openInput(uri.toString()).use { input -> openOutput(outputPath, append = false).use { input.copyTo(it, BUFFER_SIZE) } }
        }
        val info = fileInfo(FileEntry(document = document), uri.toString())
        if (outputPath == null) info.putString("data", readFileValue(uri.toString(), request.encoding))
        else info.putString("data", outputPath)
        info
      }
    }
  }

  override fun onNewIntent(intent: Intent) = Unit

  override fun invalidate() {
    appContext.removeActivityEventListener(this)
    synchronized(pickerLock) {
      pickerRequest?.promise?.reject("E_FILE_PICKER", "Native module was destroyed")
      pickerRequest = null
    }
    ioExecutor.shutdownNow()
    super.invalidate()
  }

  private fun launchPicker(intent: Intent, request: PickerRequest) {
    val activity = appContext.currentActivity
    if (activity == null) {
      request.promise.reject("E_FILE_PICKER", "No active Activity")
      return
    }
    synchronized(pickerLock) {
      if (pickerRequest != null) {
        request.promise.reject("E_FILE_PICKER", "Another document picker is already open")
        return
      }
      pickerRequest = request
    }
    activity.runOnUiThread {
      try {
        activity.startActivityForResult(intent, REQUEST_CODE)
      } catch (error: Exception) {
        synchronized(pickerLock) { pickerRequest = null }
        request.promise.reject("E_FILE_PICKER", error.message, error)
      }
    }
  }

  private fun <T> runAsync(promise: Promise, operation: () -> T) {
    try {
      ioExecutor.execute {
        try {
          promise.resolve(operation())
        } catch (error: Exception) {
          promise.reject("E_FILE_SYSTEM", error.message ?: "File system operation failed", error)
        }
      }
    } catch (error: Exception) {
      promise.reject("E_FILE_SYSTEM", error.message ?: "File system executor is unavailable", error)
    }
  }

  private fun externalStoragePaths(): List<Pair<String, Boolean>> =
    appContext.getExternalFilesDirs(null).mapNotNull { appFiles ->
      if (appFiles == null) return@mapNotNull null
      var root = appFiles
      repeat(3) { root = root.parentFile ?: return@repeat }
      root.canonicalPath to Environment.isExternalStorageRemovable(root)
    }

  private fun readStringArray(options: ReadableMap, key: String): List<String> {
    if (!options.hasKey(key) || options.isNull(key)) return emptyList()
    val array = options.getArray(key) ?: return emptyList()
    return (0 until array.size()).mapNotNull { index -> array.getString(index) }
  }

  private fun stringArray(values: Iterable<String>) = Arguments.createArray().apply {
    values.forEach { value -> pushString(value) }
  }

  private fun mimeTypeFromExtension(extension: String): String? =
    MimeTypeMap.getSingleton().getMimeTypeFromExtension(extension.removePrefix(".").lowercase())

  private fun resolveOpenDocumentMimeTypes(options: ReadableMap): List<String> {
    readStringArray(options, "mimeTypes").takeIf { it.isNotEmpty() }?.let { return it }
    val extensions = readStringArray(options, "extTypes")
      .map { it.trim().removePrefix(".").lowercase() }
      .filter { it.isNotEmpty() }
      .distinct()
    if (extensions.isEmpty()) return listOf("*/*")
    val mimeTypes = extensions.map(::mimeTypeFromExtension)
    // 自定义扩展名（如 lxmc）无法映射到 MIME 类型，若仅按已解析出的 MIME 类型过滤，
    // 系统文件选择器会隐藏这些文件，因此这里回退为 */*，由调用方按扩展名进行校验
    if (mimeTypes.any { it == null }) return listOf("*/*")
    return mimeTypes.filterNotNull().distinct()
  }

  private fun resolveEntry(path: String): FileEntry {
    if (path.isBlank()) throw IllegalArgumentException("Path must not be empty")
    val uri = Uri.parse(path)
    if (uri.scheme == "content") {
      val segments = uri.pathSegments
      val treeIndex = segments.indexOf("tree")
      val documentIndex = segments.indexOf("document")
      val appendedName = (documentIndex >= 0 && segments.size > documentIndex + 2) ||
        (documentIndex < 0 && treeIndex >= 0 && segments.size > treeIndex + 2)
      if (appendedName) {
        val parentPath = path.substringBeforeLast('/')
        val name = Uri.decode(path.substringAfterLast('/'))
        val parent = directDocument(Uri.parse(parentPath)) ?: throw IOException("Invalid document tree URI")
        return FileEntry(document = parent.findFile(name))
      }
      return FileEntry(document = directDocument(uri))
    }
    if (uri.scheme != null && uri.scheme != "file") throw IllegalArgumentException("Unsupported URI scheme: ${uri.scheme}")
    return FileEntry(file = localFile(path))
  }

  private fun directDocument(uri: Uri): DocumentFile? = try {
    if (DocumentsContract.isTreeUri(uri)) DocumentFile.fromTreeUri(appContext, uri)
    else if (uri.pathSegments.contains("document")) DocumentFile.fromSingleUri(appContext, uri)
    else DocumentFile.fromSingleUri(appContext, uri)
  } catch (error: Exception) {
    throw IOException("Unable to access document URI", error)
  }

  private fun localFile(path: String): File {
    val uri = Uri.parse(path)
    return if (uri.scheme == "file") File(uri.path ?: throw IllegalArgumentException("Invalid file URI")) else File(path)
  }

  private fun createEntry(path: String, directory: Boolean): FileEntry {
    if (!path.startsWith("content://")) {
      val target = localFile(path)
      if (target.exists()) {
        if (directory && !target.isDirectory) throw IOException("Path exists and is not a directory: $path")
        return FileEntry(file = target)
      }
      if (directory) {
        if (!target.mkdirs() && !target.isDirectory) throw IOException("Unable to create directory: $path")
        return FileEntry(file = target)
      }
      return FileEntry(file = target)
    }
    resolveEntry(path).takeIf { it.exists }?.let {
      if (directory && !it.isDirectory) throw IOException("Path exists and is not a directory: $path")
      return it
    }
    val parentPath = path.substringBeforeLast('/', "")
    val name = Uri.decode(path.substringAfterLast('/'))
    validateName(name)
    val parent = directDocument(Uri.parse(parentPath)) ?: throw IOException("Invalid destination directory")
    val created = if (directory) parent.createDirectory(name) else parent.createFile("application/octet-stream", name)
    if (directory && created?.isDirectory != true) throw IOException("Path exists and is not a directory: $path")
    return FileEntry(document = created ?: throw IOException("Unable to create document: $path"))
  }

  private fun openInput(path: String): InputStream {
    if (path.startsWith("content://")) {
      val entry = resolveEntry(path)
      val uri = entry.uri ?: throw IOException("Document not found: $path")
      return appContext.contentResolver.openInputStream(uri) ?: throw IOException("Unable to open document: $path")
    }
    val file = localFile(path)
    if (!file.isFile) throw IOException("Not a file: $path")
    return FileInputStream(file)
  }

  private fun openOutput(path: String, append: Boolean): OutputStream {
    if (path.startsWith("content://")) {
      val entry = resolveEntry(path)
      val document = if (entry.exists) entry.document ?: throw IOException("Not a file: $path") else createEntry(path, directory = false).document
      val uri = document?.uri ?: throw IOException("Unable to create document: $path")
      return appContext.contentResolver.openOutputStream(uri, if (append) "wa" else "wt")
        ?: throw IOException("Unable to open document for writing: $path")
    }
    val file = localFile(path)
    file.parentFile?.let { if (!it.exists() && !it.mkdirs()) throw IOException("Unable to create parent directory") }
    return FileOutputStream(file, append)
  }

  private fun openTarInput(path: String): InputStream {
    val buffered = BufferedInputStream(openInput(path), BUFFER_SIZE)
    buffered.mark(2)
    val first = buffered.read()
    val second = buffered.read()
    buffered.reset()
    return if (first == 0x1f && second == 0x8b) {
      GzipCompressorInputStream.builder().setInputStream(buffered).setDecompressConcatenated(true).get()
    } else {
      buffered
    }
  }

  private fun resolveTarDestination(path: String): FileEntry {
    val entry = resolveEntry(path)
    if (entry.exists) {
      if (!entry.isDirectory) throw IOException("Not a directory: $path")
      return entry
    }
    return createEntry(path, directory = true)
  }

  private fun ensureTarTargetOutsideSource(source: FileEntry, toPath: String) {
    val sourceDirectory = source.file?.takeIf { it.isDirectory } ?: return
    if (toPath.startsWith("content://")) return
    val sourcePath = sourceDirectory.canonicalPath
    val targetPath = localFile(toPath).canonicalPath
    if (targetPath.startsWith("$sourcePath${File.separator}")) {
      throw IOException("Tar destination must not be inside the source directory")
    }
  }

  private fun entryName(entry: FileEntry, fallbackPath: String): String =
    entry.file?.name?.takeIf { it.isNotEmpty() }
      ?: entry.document?.name?.takeIf { it.isNotEmpty() }
      ?: fallbackPath.substringAfterLast('/')

  private fun addTarDirectory(tar: TarWriter, directory: FileEntry, basePath: String) {
    val children = directory.file?.listFiles()?.map { FileEntry(file = it) }
      ?: directory.document?.listFiles()?.map { FileEntry(document = it) }
      ?: throw IOException("Unable to list directory")
    children.sortedBy { entryName(it, "") }.forEach { child ->
      val name = entryName(child, "")
      if (name.isEmpty()) return@forEach
      val entryPath = if (basePath.isEmpty()) name else "$basePath/$name"
      val childFile = child.file
      if (childFile != null && isSymbolicLink(childFile)) return@forEach
      when {
        child.isDirectory -> {
          tar.writeDirectory(entryPath, modifiedTime(child))
          addTarDirectory(tar, child, entryPath)
        }
        child.isFile -> addTarFile(tar, child, entryPath)
      }
    }
  }

  private fun addTarFile(tar: TarWriter, entry: FileEntry, entryPath: String) {
    val file = entry.file
    if (file != null) {
      val size = file.length()
      if (size > MAX_TAR_ENTRY_SIZE) throw IOException("File exceeds the size limit: $entryPath")
      tar.writeFile(entryPath, size, file.lastModified()) { output ->
        FileInputStream(file).use { input -> input.copyTo(output, BUFFER_SIZE) }
      }
      return
    }
    val document = entry.document ?: throw IOException("Unable to read file: $entryPath")
    val tempFile = File.createTempFile("anylisten-tar-", ".tmp", appContext.cacheDir)
    try {
      val size = openDocumentInput(document).use { input ->
        tempFile.outputStream().use { output -> input.copyTo(output, BUFFER_SIZE) }
        tempFile.length()
      }
      if (size > MAX_TAR_ENTRY_SIZE) throw IOException("File exceeds the size limit: $entryPath")
      tar.writeFile(entryPath, size, document.lastModified()) { output ->
        FileInputStream(tempFile).use { input -> input.copyTo(output, BUFFER_SIZE) }
      }
    } finally {
      tempFile.delete()
    }
  }

  private fun openDocumentInput(document: DocumentFile): InputStream =
    appContext.contentResolver.openInputStream(document.uri) ?: throw IOException("Unable to open document")

  private fun modifiedTime(entry: FileEntry): Long =
    entry.file?.lastModified() ?: entry.document?.lastModified() ?: 0L

  private fun fileInfo(entry: FileEntry, path: String): WritableMap {
    val file = entry.file
    val document = entry.document
    if (file == null && document == null) throw IOException("File information is unavailable: $path")
    val name = file?.name ?: document?.name.orEmpty()
    val isDirectory = entry.isDirectory
    val mimeType = if (isDirectory) null else document?.type ?: mimeTypeFromExtension(name.substringAfterLast('.', ""))
    return Arguments.createMap().apply {
      putString("name", name)
      putString("path", path)
      putBoolean("isDirectory", isDirectory)
      putBoolean("isFile", entry.isFile)
      putDouble("lastModified", (file?.lastModified() ?: document?.lastModified() ?: 0L).toDouble())
      putBoolean("canRead", file?.canRead() ?: document?.canRead() ?: false)
      putString("data", "")
      putString("mimeType", mimeType)
      putDouble("size", (file?.takeIf { it.isFile }?.length() ?: document?.takeIf { it.isFile }?.length() ?: 0L).toDouble())
    }
  }

  private fun requireExists(entry: FileEntry, path: String) {
    if (!entry.exists) throw IOException("File does not exist: $path")
  }

  private fun deleteRecursively(root: FileEntry): Boolean {
    val pending = ArrayDeque<Pair<FileEntry, Boolean>>()
    pending.addLast(root to false)
    var success = true
    while (pending.isNotEmpty()) {
      val (entry, visited) = pending.removeLast()
      if (!entry.exists) continue
      if (!visited && entry.isDirectory && (entry.file == null || !isSymbolicLink(entry.file))) {
        pending.addLast(entry to true)
        val children = entry.file?.listFiles()?.map { FileEntry(file = it) }
          ?: entry.document?.listFiles()?.map { FileEntry(document = it) }
          ?: emptyList()
        children.forEach { pending.addLast(it to false) }
      } else {
        val deleted = entry.file?.delete() ?: entry.document?.delete() ?: false
        success = success && deleted
      }
    }
    return success
  }

  private fun validateName(name: String) {
    if (name.isBlank() || name == "." || name == ".." || name.contains('/') || name.contains('\\')) {
      throw IllegalArgumentException("Invalid file name")
    }
  }

  private fun isSymbolicLink(file: File): Boolean = try {
    Os.lstat(file.absolutePath).st_mode and OsConstants.S_IFMT == OsConstants.S_IFLNK
  } catch (_: Exception) {
    true
  }

  private fun joinPath(directory: String, name: String): String = "${directory.trimEnd('/')}/$name"

  private fun decode(data: String, encoding: String): ByteArray = when (encoding.lowercase()) {
    "base64" -> decodeBase64Limited(data)
    "utf-8", "utf8" -> {
      require(data.length <= MAX_FILE_CONTENT_SIZE) { "File content exceeds the 32 MiB limit" }
      data.toByteArray(Charsets.UTF_8).also {
        require(it.size <= MAX_FILE_CONTENT_SIZE) { "File content exceeds the 32 MiB limit" }
      }
    }
    else -> throw IllegalArgumentException("Unsupported encoding: $encoding")
  }

  private fun decodeBase64Limited(data: String): ByteArray {
    val maxEncodedLength = ((MAX_FILE_CONTENT_SIZE.toLong() + 2L) / 3L) * 4L
    require(data.length.toLong() <= maxEncodedLength) { "File content exceeds the 32 MiB limit" }
    return Base64.decode(data, Base64.DEFAULT).also {
      require(it.size <= MAX_FILE_CONTENT_SIZE) { "File content exceeds the 32 MiB limit" }
    }
  }

  private fun encode(data: ByteArray, encoding: String): String = when (encoding.lowercase()) {
    "base64" -> Base64.encodeToString(data, Base64.NO_WRAP)
    "utf-8", "utf8" -> String(data, Charsets.UTF_8)
    else -> throw IllegalArgumentException("Unsupported encoding: $encoding")
  }

  private fun readFileValue(path: String, encoding: String): String = openInput(path).use { encode(readAll(it), encoding) }

  private fun readLastLinesFromFile(file: File, lineCount: Int): String = RandomAccessFile(file, "r").use { input ->
    var end = input.length()
    if (end == 0L) return@use ""

    input.seek(end - 1)
    when (input.read()) {
      '\n'.code -> {
        end--
        if (end > 0) {
          input.seek(end - 1)
          if (input.read() == '\r'.code) end--
        }
      }
      '\r'.code -> end--
    }
    if (end == 0L) return@use ""

    var start = 0L
    var linesFound = 0
    var chunkEnd = end
    var skipCarriageReturn = false
    val buffer = ByteArray(BUFFER_SIZE)
    while (chunkEnd > 0 && linesFound < lineCount) {
      val chunkStart = maxOf(0L, chunkEnd - buffer.size)
      val chunkLength = (chunkEnd - chunkStart).toInt()
      input.seek(chunkStart)
      input.readFully(buffer, 0, chunkLength)

      var index = chunkLength - 1
      while (index >= 0 && linesFound < lineCount) {
        val value = buffer[index].toInt() and 0xff
        if (skipCarriageReturn && value == '\r'.code) {
          skipCarriageReturn = false
        } else {
          skipCarriageReturn = value == '\n'.code
          if (value == '\n'.code || value == '\r'.code) {
            linesFound++
            if (linesFound == lineCount) start = chunkStart + index + 1
          }
        }
        index--
      }
      chunkEnd = chunkStart
    }

    val byteCount = end - start
    if (byteCount > MAX_FILE_CONTENT_SIZE) throw IOException("Tail content exceeds the 32 MiB limit")
    val bytes = ByteArray(byteCount.toInt())
    input.seek(start)
    input.readFully(bytes)
    String(bytes, Charsets.UTF_8).replace("\r\n", "\n")
  }

  private fun readLastLinesFromStream(input: InputStream, lineCount: Int): String {
    val lines = ArrayDeque<String>(minOf(lineCount, MAX_LAST_LINES))
    var totalCharacters = 0
    BufferedReader(InputStreamReader(input, Charsets.UTF_8), BUFFER_SIZE).use { reader ->
      while (true) {
        val line = reader.readLine() ?: break
        if (line.length > MAX_FILE_CONTENT_SIZE) throw IOException("Tail line exceeds the 32 MiB limit")
        if (lines.size == lineCount) totalCharacters -= lines.removeFirst().length
        if (line.length > MAX_FILE_CONTENT_SIZE - totalCharacters) {
          throw IOException("Tail content exceeds the 32 MiB limit")
        }
        lines.addLast(line)
        totalCharacters += line.length
      }
    }
    return lines.joinToString("\n")
  }

  private fun readAll(input: InputStream): ByteArray = ByteArrayOutputStream().use { output ->
    val buffer = ByteArray(BUFFER_SIZE)
    while (true) {
      val count = input.read(buffer)
      if (count < 0) break
      if (count > MAX_FILE_CONTENT_SIZE - output.size()) throw IOException("File content exceeds the 32 MiB limit")
      output.write(buffer, 0, count)
    }
    output.toByteArray()
  }

  private fun copyLimited(input: InputStream, output: OutputStream, maxBytes: Int) {
    val buffer = ByteArray(BUFFER_SIZE)
    var totalBytes = 0
    while (true) {
      val count = input.read(buffer)
      if (count < 0) return
      if (count > maxBytes - totalBytes) throw IOException("Content exceeds the 32 MiB limit")
      output.write(buffer, 0, count)
      totalBytes += count
    }
  }

  companion object {
    private const val REQUEST_CODE = 27867
    private const val BUFFER_SIZE = 32 * 1024
    private const val IO_THREADS = 3
    private const val MAX_QUEUED_TASKS = 128
    private const val MAX_LAST_LINES = 100_000
    private const val MAX_FILE_CONTENT_SIZE = 32 * 1024 * 1024
    private const val MAX_TAR_ENTRIES = 100_000
    private const val MAX_TAR_ENTRY_SIZE = 512L * 1024 * 1024
    private const val MAX_TAR_TOTAL_SIZE = 1024L * 1024 * 1024
    private val HASH_ALGORITHMS = mapOf(
      "md5" to "MD5",
      "sha1" to "SHA-1",
      "sha256" to "SHA-256",
      "sha512" to "SHA-512",
    )
  }
}

private class LimitedOutputStream(output: OutputStream, private val maxBytes: Int) : FilterOutputStream(output) {
  private var bytesWritten = 0

  override fun write(value: Int) {
    require(bytesWritten < maxBytes) { "Compressed content exceeds the 32 MiB limit" }
    out.write(value)
    bytesWritten++
  }

  override fun write(buffer: ByteArray, offset: Int, length: Int) {
    require(length <= maxBytes - bytesWritten) { "Compressed content exceeds the 32 MiB limit" }
    out.write(buffer, offset, length)
    bytesWritten += length
  }
}
