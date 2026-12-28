import { createCache } from '@any-listen/common/cache'
import { PIC_FILE_TYPES } from '@any-listen/common/constants'
import { getMimeType } from '@any-listen/common/mime'
import { sizeFormate, isUrl, isLikelyGarbage } from '@any-listen/common/utils'

import { type FileMetadata, parseBufferMetadata } from './musicMetadata'
import { basename, dirname, existsFile, extname, extnameRaw, joinPath, readFile, statFile } from './nativeModules/fileSystem'
import { decodeString } from './nativeModules/utils/decodeString'
import { request } from './request'

type MetaData = FileMetadata & Awaited<ReturnType<typeof parseBufferMetadata>>
const cache = createCache<MetaData>({ max: 80, ttl: 60 * 1000, updateAgeOnGet: true })
const nextLenMap = {
  0: 8 * 1024,
  [8 * 1024]: 16 * 1024,
  [16 * 1024]: 32 * 1024,
  [32 * 1024]: 64 * 1024,
  [64 * 1024]: 96 * 1024,
  [96 * 1024]: 128 * 1024,
  [128 * 1024]: 192 * 1024,
  [192 * 1024]: 256 * 1024,
}
const MAX_META_LENGTH = 128 * 1024
const MAX_TAG_SIZE = nextLenMap[192 * 1024] * 3

const getPartialData = async (url: string, start?: number, end?: number) => {
  console.log(url, start, end)
  const resp = await request(url, {
    needRaw: true,
    headers: { Range: `bytes=${start || '0'}-${end || ''}` },
  })
  return {
    headers: resp.headers,
    body: resp.raw,
    url: resp.history.at(-1) ?? url,
  }
}
const getHead = async (url: string) => {
  const resp = await request(url, {
    method: 'HEAD',
  })
  return resp.headers
}
const requestParseMetadata = async ({
  url,
  mimeType,
  isMetaOnly = false,
  needCache = false,
  data = new Uint8Array(),
  preLength = 0,
  tagSize,
  emptyMeta = false,
}: {
  url: string
  mimeType?: string
  isMetaOnly?: boolean
  needCache?: boolean
  data?: Uint8Array
  preLength?: number
  tagSize?: number
  emptyMeta?: boolean
}) => {
  if (cache.has(url)) return cache.get(url)!
  let nextLength = nextLenMap[preLength]
  if (tagSize) {
    nextLength = tagSize
  } else if (!nextLength || (isMetaOnly && emptyMeta && nextLength > MAX_META_LENGTH)) return null
  const resp = await getPartialData(url, preLength, nextLength - 1)
  const combined = new Uint8Array(data.length + resp.body.length)
  combined.set(data)
  combined.set(resp.body, data.length)
  data = combined
  mimeType ||= resp.headers['content-type'] || getMimeType(basename(resp.url))
  const ext = extname(resp.url).replace(/^\./, '')
  const metaHead = await parseBufferMetadata(data, mimeType, ext).catch((err: Error) => {
    if (err.message.includes('exceeds remaining file')) {
      if (tagSize) {
        tagSize = 0
      } else {
        const _tagSize = parseInt(/tag size (\d+)/.exec(err.message)?.[1] || '0', 10)
        if (_tagSize > 0 && _tagSize < MAX_TAG_SIZE) {
          tagSize = _tagSize + nextLength
        }
      }
    }
    return null
  })
  if (metaHead) {
    if (metaHead.name || metaHead.singer || metaHead.albumName) {
      const metadata: MetaData = {
        ...metaHead,
        unparsed: false,
        ext,
        sizeStr: sizeFormate(parseInt(resp.headers['content-length'] || '0', 10) || 0),
      }
      if (needCache) cache.set(url, metadata)
      return metadata
    }
    emptyMeta = true
  }
  return requestParseMetadata({
    url,
    mimeType,
    isMetaOnly,
    needCache,
    data,
    preLength: nextLength,
    tagSize,
    emptyMeta,
  })
}
let requestParseMetadataPromises = new Map<string, ReturnType<typeof requestParseMetadata>>()
const handleParseMetadata = async (opts: {
  url: string
  isMetaOnly?: boolean
  needCache?: boolean
}): Promise<MetaData | null> => {
  if (cache.has(opts.url)) return cache.get(opts.url)!
  if (requestParseMetadataPromises.has(opts.url)) return requestParseMetadataPromises.get(opts.url)!
  const promise = requestParseMetadata(opts).finally(() => {
    requestParseMetadataPromises.delete(opts.url)
  })
  requestParseMetadataPromises.set(opts.url, promise)
  return promise
}

export const parseMusicMetadata = async (url: string): Promise<MetaData | null> => {
  // const mimeType = getMimeType(basename(url))
  const metaHead = await handleParseMetadata({ url, isMetaOnly: true, needCache: true })
  // logcat.info('metaHead', metaHead)
  if (metaHead?.name || metaHead?.singer || metaHead?.albumName) return metaHead
  const headers = await getHead(url)
  const fileSize = parseInt(headers['content-length'] || '0', 10)
  if (isNaN(fileSize) || !fileSize) {
    console.error('Get file size error', url, headers)
    return null
  }
  const resp = await getPartialData(url, fileSize - 32 * 1024) // last 32k
  const mimeType = resp.headers['content-type'] || getMimeType(basename(resp.url))
  const ext = extname(resp.url).replace(/^\./, '')
  const metaTail = await parseBufferMetadata(resp.body, mimeType, ext).catch(() => {
    // logcat.error('parseBufferMetadata error', err)
    return null
  })
  // logcat.info('metaTail', metaTail)
  if (metaTail?.name || metaTail?.singer || metaTail?.albumName) {
    return {
      ...metaTail,
      unparsed: false,
      ext,
      sizeStr: sizeFormate(fileSize),
    }
  }
  return null
}

// const checkFile = async (webDAVClient: WebDAVClient, path: string) => {
//   return webDAVClient
//     .getPartial(path, 0, 1)
//     .then(() => true)
//     .catch(() => false)
// }

const getFileUrl = async (path: string) => {
  const content = (await readFile(path).catch(() => '')).toString()
  const url = content
    .split(/\r?\n/)
    .find((line) => line.trim() !== '')
    ?.trim()

  return url && isUrl(url) ? url : null
}
const parseStrmFileMetadata = async (path: string) => {
  const url = await getFileUrl(path)
  if (!url) return null
  return parseMusicMetadata(url)
}

export const buildStrmFileMetadata = async (path: string, parseMetadata = true): Promise<FileMetadata | null> => {
  if (parseMetadata) {
    const data = await parseStrmFileMetadata(path)
    if (!data) return null
    const { pic, lyric, ...metadata } = data
    return metadata
  }
  const ext = extname(path)
  const name = basename(path, ext)
  return {
    unparsed: true,
    name,
    singer: '',
    interval: null,
    albumName: '',
    sizeStr: '',
    ext: '',
    bitrateLabel: '',
    year: 0,
    trackNo: null,
    discNo: null,
  }
}

export const getStrmFileUrl = async (path: string) => {
  if (!path || typeof path !== 'string') throw new Error('invalid path')
  return getFileUrl(path)
}

const tryPicExt = PIC_FILE_TYPES.map((t) => `.${t}`)
export const getStrmFilePic = async (path: string) => {
  const filePath = new RegExp(`\\${extnameRaw(path)}$`)
  for await (const ext of tryPicExt) {
    const picPath = path.replace(filePath, ext)
    if (await existsFile(picPath)) return picPath
  }

  const url = await getFileUrl(path)
  if (!url) return null
  const metaHead = await handleParseMetadata({ url, isMetaOnly: false, needCache: true })

  // 尝试读取同目录下的cover.jpg
  let coverPath = joinPath(dirname(path), 'cover')
  for await (const ext of tryPicExt) {
    const picPath = coverPath + ext
    if (await existsFile(picPath)) return picPath
  }
  coverPath = joinPath(dirname(path), 'Cover')
  for await (const ext of tryPicExt) {
    const picPath = coverPath + ext
    if (await existsFile(picPath)) return picPath
  }
  return metaHead?.pic || null
}

export const getStrmFileLyric = async (path: string) => {
  // 尝试读取同目录下的同名lrc文件
  const lrcPath = path.replace(new RegExp(`\\${extnameRaw(path)}$`), '.lrc')
  const stats = await statFile(lrcPath)
  // console.log(lrcPath, stats)
  if (stats && stats.size < 1024 * 1024 * 10) {
    const lrcBuf = await readFile(lrcPath)
    const lrc = await decodeString(lrcBuf)
    if (lrc && !isLikelyGarbage(lrc)) return lrc
  }

  const url = await getFileUrl(path)
  if (!url) return null
  const metaHead = await handleParseMetadata({ url, isMetaOnly: false, needCache: true })
  return metaHead?.lyric || null
}
