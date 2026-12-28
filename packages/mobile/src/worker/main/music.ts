import { isValidLyric } from '@any-listen/common/tools'

import { parseLyrics } from '@/shared/lrcTool'
import { unlink } from '@/shared/nativeModules/fileSystem'

import { langS2T } from './common'
import { logger } from './shared/logger'
import { createLocalMusicInfo, getLocalMusicFileLyric, getLocalMusicFilePic, parseLocalMusicInfoMetadata } from './shared/music'

interface PicBuffer {
  format: string
  data: string
}
export const getMusicFilePic = async (filePath: string): Promise<string | PicBuffer> => {
  const picture = await getLocalMusicFilePic(filePath).catch((err) => {
    logger.error('getMusicFilePic', filePath, err)
    return null
  })
  if (!picture) return ''
  if (typeof picture == 'string') return picture
  const [type, ext] = picture.format.split('/')
  if (type != 'image') return ''
  return {
    format: ext,
    data: picture.data,
  }
}

export const getMusicFileLyric = async (
  filePath: string
): Promise<Pick<AnyListen.Music.LyricInfo, 'awlyric' | 'lyric' | 'rlyric' | 'tlyric'> | null> => {
  const lyric = await getLocalMusicFileLyric(filePath).catch((err) => {
    logger.error('getMusicFileLyric', filePath, err)
    return null
  })
  if (!lyric || (!isValidLyric(lyric) && !/(?:^|\n)\[awlrc:\w+/.test(lyric))) return null
  return parseLyrics(lyric)
}

/**
 * 创建本地列表音乐信息
 * @param filePaths 文件路径
 * @param parseMetadata 是否解析元数据
 */
export const createLocalMusicInfos = async (
  filePaths: string[],
  deviceId: string,
  parseMetadata: boolean
): Promise<AnyListen.Music.MusicInfoLocal[]> => {
  const list: AnyListen.Music.MusicInfoLocal[] = []
  for await (const path of filePaths) {
    const musicInfo = await createLocalMusicInfo(path, deviceId, parseMetadata).catch((err) => {
      logger.error('createLocalMusicInfo', path, err)
      return null
    })
    if (!musicInfo) continue
    list.push(musicInfo)
  }

  return list
}

export const parseLocalMusicInfosMetadata = async (msuicInfos: AnyListen.Music.MusicInfoLocal[]) => {
  const list: AnyListen.Music.MusicInfoLocal[] = []
  for await (const info of msuicInfos) {
    const metaInfo = await parseLocalMusicInfoMetadata(info.meta.filePath).catch((err) => {
      logger.error('parseLocalMusicInfoMetadata', info.meta.filePath, err)
      return null
    })
    if (!metaInfo) continue
    const { meta, ...base } = metaInfo
    list.push({
      ...info,
      ...base,
      meta: {
        ...info.meta,
        ...meta,
      },
    })
  }

  return list
}

export const removeMusicFiles = async (paths: string[]) => {
  for (const path of paths) {
    await unlink(path)
  }
}

export { parseLocalMusicInfoMetadata } from './shared/music'

export { scanFolderMusics, stopFolderMusicsScan } from './scanMusics'

export const lyricS2T = async (lyricInfo: AnyListen.Music.LyricInfo) => {
  lyricInfo.lyric &&= langS2T(lyricInfo.lyric)
  lyricInfo.tlyric &&= langS2T(lyricInfo.tlyric)
  lyricInfo.rlyric &&= langS2T(lyricInfo.rlyric)
  lyricInfo.awlyric &&= langS2T(lyricInfo.awlyric)
  if (lyricInfo.rawlrcInfo) {
    lyricInfo.rawlrcInfo.lyric &&= langS2T(lyricInfo.rawlrcInfo.lyric)
    lyricInfo.rawlrcInfo.tlyric &&= langS2T(lyricInfo.rawlrcInfo.tlyric)
    lyricInfo.rawlrcInfo.rlyric &&= langS2T(lyricInfo.rawlrcInfo.rlyric)
    lyricInfo.rawlrcInfo.awlyric &&= langS2T(lyricInfo.rawlrcInfo.awlyric)
  }
  return lyricInfo
}

export { getStrmFileUrl } from './shared/music'
