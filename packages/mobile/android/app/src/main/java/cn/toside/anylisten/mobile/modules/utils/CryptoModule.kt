package cn.toside.anylisten.mobile.modules.utils

import android.util.Base64
import cn.toside.anylisten.mobile.modules.NativeCryptoSpec
import cn.toside.anylisten.mobile.modules.boundedExecutor
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import java.nio.charset.StandardCharsets
import java.security.KeyFactory
import java.security.KeyPairGenerator
import java.security.MessageDigest
import java.security.SecureRandom
import java.security.spec.PKCS8EncodedKeySpec
import java.security.spec.X509EncodedKeySpec
import java.nio.ByteBuffer
import java.util.concurrent.RejectedExecutionException
import java.util.concurrent.ThreadPoolExecutor
import javax.crypto.Cipher
import javax.crypto.spec.IvParameterSpec
import javax.crypto.spec.SecretKeySpec

class CryptoModule(context: ReactApplicationContext) : NativeCryptoSpec(context) {
  private val executor: ThreadPoolExecutor = boundedExecutor(CRYPTO_THREADS, MAX_QUEUED_TASKS, "CryptoModule")

  override fun randomBytes(size: Double, promise: Promise) = runAsync(promise) {
    require(size.isFinite() && size >= 0 && size <= MAX_RANDOM_BYTES && size % 1.0 == 0.0) {
      "size must be an integer between 0 and $MAX_RANDOM_BYTES"
    }
    val bytes = ByteArray(size.toInt())
    secureRandom.nextBytes(bytes)
    encodeBase64(bytes)
  }

  override fun randomUUID(promise: Promise) = runAsync(promise) {
    val bytes = ByteArray(UUID_BYTES)
    secureRandom.nextBytes(bytes)
    bytes[VERSION_BYTE] = ((bytes[VERSION_BYTE].toInt() and 0x0f) or UUID_VERSION_4).toByte()
    bytes[VARIANT_BYTE] = ((bytes[VARIANT_BYTE].toInt() and 0x3f) or UUID_VARIANT_RFC_4122).toByte()
    val buffer = ByteBuffer.wrap(bytes)
    java.util.UUID(buffer.long, buffer.long).toString()
  }

  override fun generateRsaKey(promise: Promise) = runAsync(promise) {
    val generator = KeyPairGenerator.getInstance("RSA")
    generator.initialize(RSA_KEY_SIZE)
    val pair = generator.generateKeyPair()
    Arguments.createMap().apply {
      putString("publicKey", encodeBase64(pair.public.encoded))
      putString("privateKey", encodeBase64(pair.private.encoded))
    }
  }

  override fun rsaEncrypt(mode: String, dataBase64: String, key: String, promise: Promise) = runAsync(promise) {
    val publicKey = KeyFactory.getInstance("RSA").generatePublic(X509EncodedKeySpec(decodeKey(key)))
    val cipher = Cipher.getInstance(requireRsaMode(mode))
    cipher.init(Cipher.ENCRYPT_MODE, publicKey)
    encodeBase64(cipher.doFinal(decodeBase64(dataBase64)))
  }

  override fun rsaDecrypt(mode: String, dataBase64: String, key: String, encoding: String, promise: Promise) = runAsync(promise) {
    val privateKey = KeyFactory.getInstance("RSA").generatePrivate(PKCS8EncodedKeySpec(decodeKey(key)))
    val cipher = Cipher.getInstance(requireRsaMode(mode))
    cipher.init(Cipher.DECRYPT_MODE, privateKey)
    encodeOutput(cipher.doFinal(decodeBase64(dataBase64)), encoding)
  }

  override fun aesEncrypt(mode: String, dataBase64: String, keyBase64: String, ivBase64: String, promise: Promise) =
    runAsync(promise) {
      cryptAes(Cipher.ENCRYPT_MODE, mode, dataBase64, keyBase64, ivBase64)
    }

  override fun aesDecrypt(mode: String, dataBase64: String, keyBase64: String, ivBase64: String, encoding: String, promise: Promise) =
    runAsync(promise) {
      cryptAes(Cipher.DECRYPT_MODE, mode, dataBase64, keyBase64, ivBase64, encoding)
    }

  override fun digest(algorithm: String, data: String, encoding: String, promise: Promise) = runAsync(promise) {
    val digest = MessageDigest.getInstance(requireDigestAlgorithm(algorithm))
      .digest(decodeInput(data, encoding))
    digest.joinToString("") { byte -> "%02x".format(byte.toInt() and 0xff) }
  }

  override fun base64Decode(data: String, promise: Promise) = runAsync(promise) {
    String(decodeBase64(data), StandardCharsets.UTF_8)
  }

  override fun invalidate() {
    executor.shutdown()
    super.invalidate()
  }

  private fun cryptAes(
    operation: Int,
    mode: String,
    dataBase64: String,
    keyBase64: String,
    ivBase64: String,
    encoding: String = "base64",
  ): String {
    val key = decodeBase64(keyBase64, AES_KEY_BYTES, "AES key")
    require(key.size == 16 || key.size == 24 || key.size == 32) { "AES key must be 16, 24, or 32 bytes" }
    val cipherMode = when (mode) {
      "CBC_128_PKCS7Padding" -> AES_CBC_PKCS7
      "ECB_128_NoPadding" -> AES_ECB_ALIAS
      else -> throw IllegalArgumentException("Unsupported AES mode")
    }
    val cipher = Cipher.getInstance(cipherMode)
    val secretKey = SecretKeySpec(key, "AES")
    if (cipherMode == AES_CBC_PKCS7) {
      val iv = decodeBase64(ivBase64, AES_BLOCK_SIZE, "AES-CBC IV")
      require(iv.size == AES_BLOCK_SIZE) { "AES-CBC IV must be exactly 16 bytes" }
      cipher.init(operation, secretKey, IvParameterSpec(iv))
    } else {
      cipher.init(operation, secretKey)
    }
    val result = cipher.doFinal(decodeBase64(dataBase64))
    return if (operation == Cipher.DECRYPT_MODE) encodeOutput(result, encoding) else encodeBase64(result)
  }

  private fun decodeInput(data: String, encoding: String): ByteArray = when (encoding) {
    "base64" -> decodeBase64(data, MAX_INPUT_BYTES, "Input")
    "utf-8" -> {
      require(data.length <= MAX_INPUT_BYTES) { "Input exceeds the 32 MiB limit" }
      data.toByteArray(StandardCharsets.UTF_8).also { require(it.size <= MAX_INPUT_BYTES) { "Input exceeds the 32 MiB limit" } }
    }
    else -> throw IllegalArgumentException("Unsupported input encoding")
  }

  private fun encodeOutput(data: ByteArray, encoding: String): String = when (encoding) {
    "base64" -> encodeBase64(data)
    "utf-8" -> String(data, StandardCharsets.UTF_8)
    else -> throw IllegalArgumentException("Unsupported output encoding")
  }

  private fun requireRsaMode(mode: String): String = when (mode) {
    "RSA_PKCS1_OAEP_PADDING" -> RSA_OAEP_SHA1
    "RSA_NO_PADDING" -> RSA_NO_PADDING
    else -> throw IllegalArgumentException("Unsupported RSA padding mode")
  }

  private fun requireDigestAlgorithm(algorithm: String): String = when (algorithm) {
    "MD5", "SHA-1", "SHA-256", "SHA-512" -> algorithm
    else -> throw IllegalArgumentException("Unsupported digest algorithm")
  }

  private fun decodeKey(key: String): ByteArray {
    require(key.length <= MAX_KEY_TEXT_LENGTH) { "Encoded key is too large" }
    return decodeBase64(key.replace(Regex("-----BEGIN [^-]+-----|-----END [^-]+-----"), ""), MAX_KEY_BYTES, "Key")
  }

  private fun decodeBase64(value: String, maxBytes: Int = MAX_INPUT_BYTES, label: String = "Input"): ByteArray {
    val maxEncodedLength = ((maxBytes.toLong() + 2L) / 3L) * 4L
    require(value.length.toLong() <= maxEncodedLength) { "$label exceeds the size limit" }
    return Base64.decode(value, Base64.DEFAULT).also { require(it.size <= maxBytes) { "$label exceeds the size limit" } }
  }

  private fun encodeBase64(value: ByteArray): String = Base64.encodeToString(value, Base64.NO_WRAP)

  private fun <T> runAsync(promise: Promise, block: () -> T) {
    try {
      executor.execute {
        try {
          promise.resolve(block())
        } catch (error: Exception) {
          promise.reject("CRYPTO_ERROR", error.message ?: "Cryptographic operation failed", error)
        }
      }
    } catch (error: RejectedExecutionException) {
      promise.reject("CRYPTO_BUSY", "Too many cryptographic operations are pending", error)
    }
  }

  companion object {
    private val secureRandom = SecureRandom()
    private const val MAX_RANDOM_BYTES = 1_048_576.0
    private const val CRYPTO_THREADS = 2
    private const val MAX_QUEUED_TASKS = 2
    private const val MAX_INPUT_BYTES = 32 * 1024 * 1024
    private const val AES_KEY_BYTES = 32
    private const val UUID_BYTES = 16
    private const val VERSION_BYTE = 6
    private const val VARIANT_BYTE = 8
    private const val UUID_VERSION_4 = 0x40
    private const val UUID_VARIANT_RFC_4122 = 0x80
    private const val MAX_KEY_BYTES = 16 * 1024
    private const val MAX_KEY_TEXT_LENGTH = 64 * 1024
    private const val RSA_KEY_SIZE = 2048
    private const val AES_BLOCK_SIZE = 16
    private const val RSA_OAEP_SHA1 = "RSA/ECB/OAEPWithSHA1AndMGF1Padding"
    private const val RSA_NO_PADDING = "RSA/ECB/NoPadding"
    private const val AES_CBC_PKCS7 = "AES/CBC/PKCS7Padding"
    private const val AES_ECB_ALIAS = "AES"
  }
}
