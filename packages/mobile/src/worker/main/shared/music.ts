import { buildFileMetadata, getFileLyric, getFilePic } from '@/shared/music'

/**
 * 创建本地音乐信息对象
 * @param path 文件路径
 * @param parseMetadata 是否解析元数据
 * @returns
 */
export const createLocalMusicInfo = async (
  path: string,
  deviceId: string,
  parseMetadata: boolean
): Promise<AnyListen.Music.MusicInfoLocal | null> => {
  let result = await buildFileMetadata(path, parseMetadata)
  if (!result) return null
  const { unparsed, name, singer, interval, albumName, sizeStr, ext, bitrateLabel, year, trackNo, discNo } = result

  const now = Date.now()

  return {
    id: path,
    name,
    singer,
    isLocal: true,
    interval,
    meta: {
      deviceId,
      musicId: path,
      unparsed,
      albumName,
      filePath: path,
      picUrl: '',
      ext,
      bitrateLabel,
      sizeStr,
      year,
      trackNo,
      discNo,
      createTime: now,
      updateTime: now,
      posTime: now,
    },
  } satisfies AnyListen.Music.MusicInfoLocal
}
export const parseLocalMusicInfoMetadata = async (path: string) => {
  let result = await buildFileMetadata(path, true)
  if (!result) return null
  const { name, singer, interval, albumName, sizeStr, ext, bitrateLabel, year, trackNo, discNo } = result
  return {
    name,
    singer,
    interval,
    meta: {
      unparsed: false,
      albumName,
      ext,
      bitrateLabel,
      sizeStr,
      year,
      trackNo,
      discNo,
      updateTime: Date.now(),
    },
  }
}

/**
 * 获取歌曲文件封面图片
 * @param path 路径
 */
export const getLocalMusicFilePic = async (path: string) => {
  return getFilePic(path)
}

/**
 * 获取歌曲文件歌词
 * @param path 路径
 */
export const getLocalMusicFileLyric = async (path: string): Promise<string | null> => {
  return getFileLyric(path)
}

export { getStrmFileUrl } from '@/shared/strm'
