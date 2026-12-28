package cn.toside.anylisten.mobile.modules.utils

import android.util.Base64
import java.io.ByteArrayOutputStream
import java.io.IOException
import java.nio.charset.StandardCharsets
import java.util.zip.CRC32
import java.util.zip.Deflater
import java.util.zip.Inflater

internal object ZlibCodec {
  private const val FINISH = "Z_FINISH"
  private const val SYNC_FLUSH = "Z_SYNC_FLUSH"
  private const val UTF8 = "utf-8"
  private const val BASE64 = "base64"
  private const val BUFFER_SIZE = 8192
  private const val MAX_INPUT_SIZE = 32 * 1024 * 1024
  private const val MAX_OUTPUT_SIZE = 32 * 1024 * 1024
  private val gzipHeader = byteArrayOf(0x1f, 0x8b.toByte(), 0x08, 0x00, 0, 0, 0, 0, 0, 0xff.toByte())

  fun compress(data: String, encoding: String, finishFlush: String, gzip: Boolean): String {
    val input = decodeInput(data, encoding)
    require(input.size <= MAX_INPUT_SIZE) { "Input exceeds the 32 MiB limit" }
    require(finishFlush == FINISH || finishFlush == SYNC_FLUSH) { "Unsupported finishFlush value" }

    val deflater = Deflater(Deflater.DEFAULT_COMPRESSION, gzip)
    return try {
      deflater.setInput(input)
      if (finishFlush == FINISH) deflater.finish()

      ByteArrayOutputStream().use { output ->
        if (gzip) output.write(gzipHeader)
        val buffer = ByteArray(BUFFER_SIZE)
        if (finishFlush == FINISH) {
          while (!deflater.finished()) {
            val count = deflater.deflate(buffer)
            if (count == 0 && !deflater.finished()) throw IOException("Deflater made no progress")
            output.write(buffer, 0, count)
            require(output.size() <= MAX_OUTPUT_SIZE) { "Compressed output exceeds the 128 MiB limit" }
          }
          if (gzip) writeGzipTrailer(output, input)
        } else {
          var count: Int
          do {
            count = deflater.deflate(buffer, 0, buffer.size, Deflater.SYNC_FLUSH)
            output.write(buffer, 0, count)
            require(output.size() <= MAX_OUTPUT_SIZE) { "Compressed output exceeds the 128 MiB limit" }
          } while (!deflater.needsInput() || count == buffer.size)
        }
        Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP)
      }
    } finally {
      deflater.end()
    }
  }

  fun decompress(data: String, encoding: String, finishFlush: String, gzip: Boolean): String {
    val input = decodeInput(data, BASE64)
    require(input.size <= MAX_INPUT_SIZE) { "Compressed input exceeds the 32 MiB limit" }
    require(finishFlush == FINISH || finishFlush == SYNC_FLUSH) { "Unsupported finishFlush value" }

    val payloadOffset = if (gzip) gzipPayloadOffset(input) else 0
    val inflater = Inflater(gzip)
    return try {
      inflater.setInput(input, payloadOffset, input.size - payloadOffset)
      ByteArrayOutputStream().use { output ->
        val buffer = ByteArray(BUFFER_SIZE)
        while (true) {
          val count = inflater.inflate(buffer)
          if (count > 0) {
            output.write(buffer, 0, count)
            require(output.size() <= MAX_OUTPUT_SIZE) { "Decompressed output exceeds the 128 MiB limit" }
          }
          when {
            inflater.finished() -> break
            inflater.needsDictionary() -> throw IOException("Compressed stream requires a dictionary")
            inflater.needsInput() -> {
              if (finishFlush == FINISH) throw IOException("Compressed stream is incomplete")
              break
            }
            count == 0 -> throw IOException("Inflater made no progress")
          }
        }

        if (gzip && inflater.finished()) verifyGzipTrailer(input, inflater, payloadOffset, output.toByteArray())
        if (!gzip && inflater.finished() && inflater.remaining != 0) throw IOException("Trailing data after deflate stream")
        encodeOutput(output.toByteArray(), encoding)
      }
    } catch (error: java.util.zip.DataFormatException) {
      throw IOException("Invalid compressed data", error)
    } finally {
      inflater.end()
    }
  }

  private fun decodeInput(data: String, encoding: String): ByteArray = when (encoding) {
    UTF8 -> {
      require(data.length <= MAX_INPUT_SIZE) { "Input exceeds the 32 MiB limit" }
      data.toByteArray(StandardCharsets.UTF_8).also {
        require(it.size <= MAX_INPUT_SIZE) { "Input exceeds the 32 MiB limit" }
      }
    }
    BASE64 -> {
      val maxEncodedLength = ((MAX_INPUT_SIZE.toLong() + 2L) / 3L) * 4L
      require(data.length.toLong() <= maxEncodedLength) { "Input exceeds the 32 MiB limit" }
      Base64.decode(data, Base64.DEFAULT).also {
        require(it.size <= MAX_INPUT_SIZE) { "Input exceeds the 32 MiB limit" }
      }
    }
    else -> throw IllegalArgumentException("Unsupported encoding: $encoding")
  }

  private fun encodeOutput(data: ByteArray, encoding: String): String = when (encoding) {
    UTF8 -> String(data, StandardCharsets.UTF_8)
    BASE64 -> Base64.encodeToString(data, Base64.NO_WRAP)
    else -> throw IllegalArgumentException("Unsupported encoding: $encoding")
  }

  private fun gzipPayloadOffset(input: ByteArray): Int {
    if (input.size < gzipHeader.size || input[0] != 0x1f.toByte() || input[1] != 0x8b.toByte() || input[2] != 8.toByte()) {
      throw IOException("Invalid gzip header")
    }
    val flags = input[3].toInt() and 0xff
    if (flags and 0xe0 != 0) throw IOException("Unsupported gzip header flags")
    var offset = 10
    if (flags and 0x04 != 0) {
      requireAvailable(input, offset, 2)
      val extraLength = littleEndian16(input, offset)
      offset += 2
      requireAvailable(input, offset, extraLength)
      offset += extraLength
    }
    if (flags and 0x08 != 0) offset = skipZeroTerminated(input, offset)
    if (flags and 0x10 != 0) offset = skipZeroTerminated(input, offset)
    if (flags and 0x02 != 0) {
      requireAvailable(input, offset, 2)
      offset += 2
    }
    require(offset <= input.size) { "Incomplete gzip header" }
    return offset
  }

  private fun verifyGzipTrailer(input: ByteArray, inflater: Inflater, payloadOffset: Int, output: ByteArray) {
    val trailerOffset = input.size - inflater.remaining
    requireAvailable(input, trailerOffset, 8)
    if (trailerOffset + 8 != input.size) throw IOException("Trailing data after gzip stream")
    val crc = CRC32().apply { update(output) }.value
    if (littleEndian32(input, trailerOffset) != crc) throw IOException("Gzip checksum mismatch")
    if (littleEndian32(input, trailerOffset + 4) != (output.size.toLong() and 0xffffffffL)) {
      throw IOException("Gzip size mismatch")
    }
    if (trailerOffset < payloadOffset) throw IOException("Invalid gzip stream")
  }

  private fun writeGzipTrailer(output: ByteArrayOutputStream, input: ByteArray) {
    val crc = CRC32().apply { update(input) }.value
    writeLittleEndian32(output, crc)
    writeLittleEndian32(output, input.size.toLong() and 0xffffffffL)
  }

  private fun writeLittleEndian32(output: ByteArrayOutputStream, value: Long) {
    repeat(4) { shift -> output.write(((value ushr (shift * 8)) and 0xff).toInt()) }
  }

  private fun littleEndian16(input: ByteArray, offset: Int): Int =
    (input[offset].toInt() and 0xff) or ((input[offset + 1].toInt() and 0xff) shl 8)

  private fun littleEndian32(input: ByteArray, offset: Int): Long =
    (input[offset].toLong() and 0xff) or
      ((input[offset + 1].toLong() and 0xff) shl 8) or
      ((input[offset + 2].toLong() and 0xff) shl 16) or
      ((input[offset + 3].toLong() and 0xff) shl 24)

  private fun requireAvailable(input: ByteArray, offset: Int, count: Int) {
    if (offset < 0 || count < 0 || offset > input.size - count) throw IOException("Incomplete gzip data")
  }

  private fun skipZeroTerminated(input: ByteArray, start: Int): Int {
    var offset = start
    while (offset < input.size && input[offset] != 0.toByte()) offset++
    if (offset == input.size) throw IOException("Incomplete gzip header")
    return offset + 1
  }
}
