import { MEDIA_FILE_TYPES, MEDIA_FILE_TYPES_LOCAL } from '@any-listen/common/constants'
import { singerFormat } from '@any-listen/common/tools'
import { formatPlayTime, isLikelyGarbage, sizeFormate } from '@any-listen/common/utils'
import {
  type MusicMetadataFull,
  type MusicMetadataCommon,
  readMetadataFullBuffer,
  readMetadata,
} from '@any-listen/react-native-music-metadata'
import { fromByteArray } from 'react-native-quick-base64'

import { basename, existsFile, extname, statFile } from './nativeModules/fileSystem'

const bitrateFormat = (metadata: MusicMetadataCommon) => {
  if (metadata.lossless) {
    if (metadata.bitsPerSample) return `${metadata.bitsPerSample}bit`
  }
  if (metadata.bitrate) return `${metadata.bitrate}k`
  return ''
}
export interface FileMetadata {
  unparsed: boolean
  name: string
  singer: string
  interval: string | null
  albumName: string
  sizeStr: string
  ext: string
  bitrateLabel: string
  year: number
  trackNo?: number | null
  discNo?: number | null
}

const getArtist = (metadata: MusicMetadataCommon) => {
  const artists = metadata.artists
  return artists.length ? singerFormat(artists.join(';')) : ''
}

/**
 * 解析音频文件的元数据
 */
export const parseBufferMetadata = async (buffer: Uint8Array, mimeType: string, ext: string) => {
  const metadata =
    (await readMetadataFullBuffer(fromByteArray(buffer), mimeType)) ??
    ({
      title: '',
      artists: [],
      album: '',
      type: '',
      size: 0,
      ext: '',
      rawTags: {},
    } satisfies MusicMetadataFull)
  // console.log(metadata)
  let name = (metadata.title || '').trim()
  const isLikelyNameGarbage = isLikelyGarbage(name)
  if (isLikelyNameGarbage) name = ''
  let singer = isLikelyNameGarbage ? '' : getArtist(metadata)
  let albumName = isLikelyNameGarbage ? '' : metadata.album.trim()
  let interval = metadata.duration && metadata.duration > 2 ? formatPlayTime(metadata.duration) : null

  return {
    name,
    singer,
    interval,
    albumName,
    bitrateLabel: bitrateFormat(metadata),
    year: metadata.year ?? 0,
    trackNo: metadata.trackNumber,
    discNo: metadata.discNumber,
    pic: metadata.picture?.[0] || null,
    lyric: metadata.lyrics?.[0] ?? '',
  }
}

export const parseFileMetadata = async (path: string): Promise<FileMetadata | null> => {
  if (!(await existsFile(path))) return null

  let metadata
  try {
    metadata =
      (await readMetadata(path, { skipCovers: true })) ??
      ({
        title: '',
        artists: [],
        album: '',
        type: '',
        size: 0,
        ext: '',
      } satisfies MusicMetadataCommon)
  } catch (err) {
    console.log(`Error parsing file metadata: ${path}`)
    console.error(err)
    return null
  }

  let ext = extname(path)
  let name = (metadata.title || '').trim()
  const isLikelyNameGarbage = isLikelyGarbage(name)
  if (isLikelyNameGarbage) name = ''
  name ||= basename(path, ext)
  let singer = isLikelyNameGarbage ? '' : getArtist(metadata)
  let interval = metadata.duration && metadata.duration > 2 ? formatPlayTime(metadata.duration) : null
  let albumName = isLikelyNameGarbage ? '' : metadata.album.trim()

  let sizeStr = sizeFormate(metadata.size ? metadata.size : (await statFile(path)).size)

  return {
    unparsed: false,
    name,
    singer,
    interval,
    albumName,
    sizeStr,
    ext: ext.replace(/^\./, ''),
    bitrateLabel: bitrateFormat(metadata),
    year: metadata.year ?? 0,
    trackNo: metadata.trackNumber,
    discNo: metadata.discNumber,
  }
}

const musicExtensions = MEDIA_FILE_TYPES.map((ext) => `.${ext}`)
const localMusicExtensions = MEDIA_FILE_TYPES_LOCAL.map((ext) => `.${ext}`)
export const isMusicFile = (filePath: string, isLocal?: boolean): boolean => {
  return (isLocal ? localMusicExtensions : musicExtensions).includes(extname(filePath))
}
