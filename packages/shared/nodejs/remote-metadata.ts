import { createCache } from '@any-listen/common/cache'
import { getMimeType } from '@any-listen/common/mime'
import type { IRangeRequestClient } from '@tokenizer/range'

import { extname } from '.'
import { buildMetadata, type ParsedMetadata } from './music-metadata'
import type { Response } from './request'

/** Bytes to request at once, enough for most tags without a cover */
const CHUNK_SIZE = 32 * 1024

type RangeResponse = Omit<Response<unknown>, 'body'>
/**
 * Request a part of a file
 * @param start first byte
 * @param end last byte (inclusive)
 */
type GetRange = (start: number, end: number) => Promise<RangeResponse>

export interface RemoteMetadata extends ParsedMetadata {
  ext: string
  /** File size in bytes */
  size: number
}

const isSuccess = ({ statusCode = 0 }: RangeResponse) => statusCode >= 200 && statusCode < 300

const parseMetadata = async (url: string, getRange: GetRange): Promise<RemoteMetadata | null> => {
  const [{ parseContentRange, tokenizer }, { parseFromTokenizer }] = await Promise.all([
    import('@tokenizer/range'),
    import('music-metadata/node'),
  ])

  let requestError: Error | null = null
  let wholeFile: RangeResponse | null = null
  const client: IRangeRequestClient = {
    async getResponse(_method, [start, end] = [0, CHUNK_SIZE - 1]) {
      const response =
        wholeFile ??
        (await getRange(start, end).catch((err: Error) => {
          requestError = err
          throw err
        }))
      const { headers, history, raw, statusCode } = response
      if (!isSuccess(response)) {
        const error = new Error(`Range request failed: ${statusCode} [${url}]`)
        // If the first part can't be read the file is not available, later it says nothing about the metadata
        if (start) requestError = error
        throw error
      }
      // The server may ignore the range, and send the whole file
      // eslint-disable-next-line require-atomic-updates
      if (statusCode != 206) wholeFile = response
      const { pathname } = new URL(history.at(-1) ?? url)
      return {
        path: pathname,
        mimeType: headers['content-type'] || getMimeType(pathname),
        acceptPartialRequests: true,
        contentRange: wholeFile
          ? { firstBytePosition: 0, lastBytePosition: raw.byteLength - 1, instanceLength: raw.byteLength }
          : parseContentRange(headers['content-range'] ?? ''),
        arrayBuffer: async () => raw,
      }
    },
    abort() {},
  }

  const parse = async () => {
    // The first part also tells the file size, which saves a HEAD request
    const reader = await tokenizer(client, {
      avoidHeadRequests: true,
      initialChunkSize: CHUNK_SIZE,
      minimumChunkSize: CHUNK_SIZE,
    })
    try {
      // Tags at the end of the file are only read if there are none at the start
      const metadata = await parseFromTokenizer(reader, { skipPostHeaders: true, duration: false })
      const { path = '', size } = reader.fileInfo
      return { ...(await buildMetadata(metadata)), ext: extname(path).replace(/^\./, ''), size }
    } finally {
      await reader.close()
    }
  }
  const metadata = await parse().catch((err: Error) => {
    if (!requestError) console.log(`Error reading remote file metadata: ${url}`, err.message)
    return null
  })
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (requestError) throw requestError as Error
  return metadata
}

/**
 * 创建远程音频文件的元数据解析器，仅请求解析所需的字节
 */
export const createRemoteMetadataParser = () => {
  const cache = createCache<RemoteMetadata>({ max: 60, ttl: 60 * 1000, updateAgeOnGet: true })
  const promises = new Map<string, Promise<RemoteMetadata | null>>()

  return async (url: string, getRange: GetRange): Promise<RemoteMetadata | null> => {
    const cached = cache.get(url)
    if (cached) return cached
    let promise = promises.get(url)
    if (!promise) {
      promise = parseMetadata(url, getRange)
        .then((metadata) => {
          if (metadata) cache.set(url, metadata)
          return metadata
        })
        .finally(() => {
          promises.delete(url)
        })
      promises.set(url, promise)
    }
    return promise
  }
}
