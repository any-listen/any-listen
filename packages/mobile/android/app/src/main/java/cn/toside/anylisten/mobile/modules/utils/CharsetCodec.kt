package cn.toside.anylisten.mobile.modules.utils

import android.util.Base64
import org.mozilla.universalchardet.UniversalDetector
import java.nio.charset.Charset
import java.nio.charset.StandardCharsets

internal object CharsetCodec {
  private const val MAX_INPUT_BYTES = 32 * 1024 * 1024

  fun decodeBase64(data: String): String {
    val maxEncodedLength = ((MAX_INPUT_BYTES.toLong() + 2L) / 3L) * 4L
    require(data.length.toLong() <= maxEncodedLength) { "Input exceeds the 32 MiB limit" }
    val bytes = Base64.decode(data, Base64.DEFAULT)
    require(bytes.size <= MAX_INPUT_BYTES) { "Input exceeds the 32 MiB limit" }

    val detector = UniversalDetector()
    detector.handleData(bytes, 0, bytes.size)
    detector.dataEnd()
    val charsetName = detector.detectedCharset
    detector.reset()

    val charset = charsetName?.let(Charset::forName) ?: StandardCharsets.UTF_8
    return String(bytes, charset)
  }
}
