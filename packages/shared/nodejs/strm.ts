import { sizeFormate, isUrl } from '@any-listen/common/utils'

import { basename, extname, readFile } from '.'
import type { FileMetadata } from './music-metadata'
import { createRemoteMetadataParser } from './remote-metadata'
import { request } from './request'

let parseRemoteMetadata: ReturnType<typeof createRemoteMetadataParser>
const parseUrlMetadata = async (url: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  parseRemoteMetadata ||= createRemoteMetadataParser()
  return parseRemoteMetadata(url, async (start, end) =>
    request(url, { needRaw: true, headers: { Range: `bytes=${start}-${end}` } })
  )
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
