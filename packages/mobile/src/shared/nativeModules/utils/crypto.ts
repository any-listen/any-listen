import CryptoModule from './NativeCrypto'

/**
 * Generate random bytes
 * @param size Number of random bytes to generate
 * @returns Random bytes as a base64 string
 */
export const randomBytes = async (size: number): Promise<string> => CryptoModule.randomBytes(size)

/**
 * Generate random UUID
 * @returns UUID string
 */
export const randomUUID = async (): Promise<string> => CryptoModule.randomUUID()

export const generateRsaKey = async (): Promise<{ publicKey: string; privateKey: string }> => CryptoModule.generateRsaKey()

/**
 * RSA encryption
 * @param mode RSA padding mode
 * @param data Data to encrypt, base64 string
 * @param key Key to use for encryption, base64 string
 * @returns Encrypted data as a base64 string
 */
export const rsaEncrypt = async (mode: AnyListen.ExtensionVM.RSA_PADDING, data: string, key: string): Promise<string> =>
  CryptoModule.rsaEncrypt(mode, data, key)

/**
 * RSA decryption
 * @param mode RSA padding mode
 * @param data Data to decrypt, base64 string
 * @param key Key to use for decryption, base64 string
 * @param encoding Encoding of the output
 * @returns Decrypted data as a base64 or utf-8 string based on encoding
 */
export const rsaDecrypt = async <T extends 'base64' | 'utf-8' = 'base64'>(
  mode: AnyListen.ExtensionVM.RSA_PADDING,
  data: string,
  key: string,
  encoding: T = 'base64' as T
): Promise<string> => CryptoModule.rsaDecrypt(mode, data, key, encoding)

/**
 * AES encryption
 * @param mode AES mode
 * @param data Data to encrypt, base64 string
 * @param key Key to use for encryption, base64 string
 * @param iv Initialization vector, base64 string
 * @returns Encrypted data as a base64 string
 */
export const aesEncrypt = async (mode: AnyListen.ExtensionVM.AES_MODE, data: string, key: string, iv: string): Promise<string> =>
  CryptoModule.aesEncrypt(mode, data, key, iv)

/**
 * AES decryption
 * @param mode AES mode
 * @param data Data to decrypt, base64 string
 * @param key Key to use for decryption, base64 string
 * @param iv Initialization vector, base64 string
 * @param encoding Encoding of the output
 * @returns Decrypted data as a base64 or utf-8 string based on encoding
 */
export const aesDecrypt = async <T extends 'base64' | 'utf-8' = 'base64'>(
  mode: AnyListen.ExtensionVM.AES_MODE,
  data: string,
  key: string,
  iv: string,
  encoding: T = 'base64' as T
): Promise<string> => CryptoModule.aesDecrypt(mode, data, key, iv, encoding)

/**
 * Compute MD5 hash
 * @param text Input text
 * @param encoding Encoding of the input text
 * @returns MD5 hash
 */
export const md5 = async (text: string, encoding: 'base64' | 'utf-8' = 'base64'): Promise<string> =>
  CryptoModule.digest('MD5', text, encoding)
/**
 * Compute SHA-1 hash
 * @param text Input text
 * @param encoding Encoding of the input text
 * @returns SHA-1 hash
 */
export const sha1 = async (text: string, encoding: 'base64' | 'utf-8' = 'base64'): Promise<string> =>
  CryptoModule.digest('SHA-1', text, encoding)
/**
 * Compute SHA-256 hash
 * @param text Input text
 * @param encoding Encoding of the input text
 * @returns SHA-256 hash
 */
export const sha256 = async (text: string, encoding: 'base64' | 'utf-8' = 'base64'): Promise<string> =>
  CryptoModule.digest('SHA-256', text, encoding)
/**
 * Compute SHA-512 hash
 * @param text Input text
 * @param encoding Encoding of the input text
 * @returns SHA-512 hash
 */
export const sha512 = async (text: string, encoding: 'base64' | 'utf-8' = 'base64'): Promise<string> =>
  CryptoModule.digest('SHA-512', text, encoding)

/**
 * Base64 decode
 * @param data Base64 encoded string
 * @returns Decoded UTF-8 string
 */
export const base64Decode = async (data: string): Promise<string> => CryptoModule.base64Decode(data)
