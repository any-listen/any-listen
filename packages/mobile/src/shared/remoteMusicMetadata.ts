import { createCache } from '@any-listen/common/cache'
import { getMimeType } from '@any-listen/common/mime'
import { readMetadataFullUrl } from '@any-listen/react-native-music-metadata'

import { buildMetadata, type ParsedMetadata } from './musicMetadata'
import { basename } from './nativeModules/fileSystem'

type Headers = Record<string, string>

export interface RemoteMetadata extends ParsedMetadata {
  ext: string
  /** File size in bytes */
  size: number
}

const parseMetadata = async (url: string, headers?: Headers): Promise<RemoteMetadata | null> => {
  const pathname = basename(url)
  const metadataFull = await readMetadataFullUrl(url, {
    headers,
    mimeType: getMimeType(pathname),
    maxFetchBytes: 24 * 1024 * 1024,
  }).catch(() => null)
  if (!metadataFull) return null
  return {
    ...(await buildMetadata(metadataFull)),
    ext: metadataFull.ext,
    size: metadataFull.size,
  }
}

/**
 * 创建远程音频文件的元数据解析器，仅请求解析所需的字节
 */
export const createRemoteMetadataParser = () => {
  const cache = createCache<RemoteMetadata>({ max: 60, ttl: 60 * 1000, updateAgeOnGet: true })
  const promises = new Map<string, Promise<RemoteMetadata | null>>()

  return async (url: string, headers?: Headers): Promise<RemoteMetadata | null> => {
    const cached = cache.get(url)
    if (cached) return cached
    let promise = promises.get(url)
    if (!promise) {
      promise = parseMetadata(url, headers)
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
