import { sizeFormate } from '@any-listen/common/utils'
import { readLyric, readPic } from '@any-listen/react-native-music-metadata'

import { parseFileMetadata, type FileMetadata } from './musicMetadata'
import { basename, extname, statFile } from './nativeModules/fileSystem'
import { buildStrmFileMetadata, getStrmFileLyric, getStrmFilePic } from './strm'

export { isMusicFile } from './musicMetadata'
export { createRemoteMetadataParser } from './remoteMusicMetadata'

export const buildFileMetadata = async (path: string, parseMetadata = true): Promise<FileMetadata | null> => {
  if (path.endsWith('.strm')) return buildStrmFileMetadata(path, parseMetadata)

  if (parseMetadata) return parseFileMetadata(path)
  const ext = extname(path)
  const name = basename(path.startsWith('content://') ? decodeURIComponent(path) : path, ext)
  return {
    unparsed: true,
    name,
    singer: '',
    interval: null,
    albumName: '',
    sizeStr: sizeFormate((await statFile(path))?.size ?? 0),
    ext: ext.replace(/^\./, ''),
    bitrateLabel: '',
    year: 0,
    trackNo: null,
    discNo: null,
  }
}

export const getFilePic = async (path: string) => {
  if (path.toLowerCase().endsWith('.strm')) return getStrmFilePic(path)
  return readPic(path)
}

export const getFileLyric = async (path: string) => {
  if (path.toLowerCase().endsWith('.strm')) return getStrmFileLyric(path)
  return readLyric(path)
}

export { getStrmFileUrl } from './strm'
