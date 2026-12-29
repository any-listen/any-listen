import { sizeFormate, isUrl } from '@any-listen/common/utils'

import { createRemoteMetadataParser } from './music'
import type { FileMetadata } from './musicMetadata'
import { basename, extname, readFile } from './nativeModules/fileSystem'

let parseRemoteMetadata: ReturnType<typeof createRemoteMetadataParser>
const parseUrlMetadata = async (url: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  parseRemoteMetadata ||= createRemoteMetadataParser()
  return parseRemoteMetadata(url)
}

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
  const metadata = await parseUrlMetadata(url)
  return metadata?.name || metadata?.singer || metadata?.albumName ? metadata : null
}

export const buildStrmFileMetadata = async (path: string, parseMetadata = true): Promise<FileMetadata | null> => {
  if (parseMetadata) {
    const data = await parseStrmFileMetadata(path)
    if (!data) return null
    const { pic, lyric, size, ...metadata } = data
    return { ...metadata, unparsed: false, sizeStr: sizeFormate(size) }
  }
  const ext = extname(path)
  const name = basename(path.startsWith('content://') ? decodeURIComponent(path) : path, ext)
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

export const getStrmFilePic = async (path: string) => {
  const url = await getFileUrl(path)
  if (!url) return null
  const metadata = await parseUrlMetadata(url)
  return metadata?.pic || null
}

export const getStrmFileLyric = async (path: string) => {
  const url = await getFileUrl(path)
  if (!url) return null
  const metadata = await parseUrlMetadata(url)
  return metadata?.lyric || null
}
