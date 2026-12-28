import NativeUtils from './NativeUtils'

type ZlibFinishFlush = 'Z_FINISH' | 'Z_SYNC_FLUSH'
type ZlibEncoding = 'base64' | 'utf-8'
interface ZlibOptions {
  finishFlush?: ZlibFinishFlush
}

const DEFAULT_ENCODING: ZlibEncoding = 'utf-8'
const DEFAULT_FINISH_FLUSH: ZlibFinishFlush = 'Z_FINISH'

/**
 * Compresses the input string using the deflate algorithm.
 * @param data The input string to be compressed.
 * @param encoding The encoding of the input string.
 * @param options Additional options for the compression.
 * @returns The compressed base64 string.
 */
export const deflate = async (data: string, encoding?: ZlibEncoding, options?: ZlibOptions): Promise<string> =>
  NativeUtils.deflate(data, encoding ?? DEFAULT_ENCODING, options?.finishFlush ?? DEFAULT_FINISH_FLUSH)

/**
 * Decompresses the input string using the inflate algorithm.
 * @param data The input base64 string to be decompressed.
 * @param encoding The encoding of the output string.
 * @param options Additional options for the decompression.
 * @returns The decompressed output string.
 */
export const inflate = async (data: string, encoding?: ZlibEncoding, options?: ZlibOptions): Promise<string> =>
  NativeUtils.inflate(data, encoding ?? DEFAULT_ENCODING, options?.finishFlush ?? DEFAULT_FINISH_FLUSH)

/**
 * Compresses the input string using the gzip algorithm.
 * @param data The input string to be compressed.
 * @param encoding The encoding of the input string.
 * @param options Additional options for the compression.
 * @returns The compressed base64 string.
 */
export const gzip = async (data: string, encoding?: ZlibEncoding, options?: ZlibOptions): Promise<string> =>
  NativeUtils.gzip(data, encoding ?? DEFAULT_ENCODING, options?.finishFlush ?? DEFAULT_FINISH_FLUSH)

/**
 * Decompresses the input string using the gunzip algorithm.
 * @param data The input base64 string to be decompressed.
 * @param encoding The encoding of the output string.
 * @param options Additional options for the decompression.
 * @returns The decompressed output string.
 */
export const gunzip = async (data: string, encoding?: ZlibEncoding, options?: ZlibOptions): Promise<string> =>
  NativeUtils.gunzip(data, encoding ?? DEFAULT_ENCODING, options?.finishFlush ?? DEFAULT_FINISH_FLUSH)
