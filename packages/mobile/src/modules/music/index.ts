import { getLyricInfo as getLocalLyric, getMusicUrl as getLocalMusicUrl, getMusicPicUrl as getLocalPicUrl } from './local'
import { getLyricInfo as getOnlineLyric, getMusicUrl as getOnlineMusicUrl, getMusicPicUrl as getOnlinePicUrl } from './online'
import { buildLyricInfo } from './shared'

export const getMusicUrl = async ({
  musicInfo,
  quality,
  isRefresh = false,
}: {
  musicInfo: AnyListen.Music.MusicInfo
  isRefresh?: boolean
  quality?: string
}): Promise<AnyListen.IPCMusic.MusicUrlInfo> => {
  if (musicInfo.isLocal) {
    const info = await getLocalMusicUrl({
      musicInfo,
      isRefresh,
      quality,
    })
    if (info) return info
    // return getLocalMusicUrl({ musicInfo, isRefresh })
  } else {
    // return getOnlineMusicUrl({ musicInfo, isRefresh, quality })
  }
  return getOnlineMusicUrl({ musicInfo, isRefresh, quality })
  // if ('progress' in musicInfo) {
  //   return getDownloadMusicUrl({ musicInfo, isRefresh })
  // } else if (musicInfo.source == 'local') {
  //   return getLocalMusicUrl({ musicInfo, isRefresh })
  // } else {
  //   return getOnlineMusicUrl({ musicInfo, isRefresh, quality })
  // }
}

export const getMusicPic = async ({
  musicInfo,
  isRefresh = false,
}: {
  musicInfo: AnyListen.Music.MusicInfo
  isRefresh?: boolean
}): Promise<AnyListen.IPCMusic.MusicPicInfo> => {
  if (musicInfo.isLocal) {
    const info = await getLocalPicUrl({
      musicInfo,
      isRefresh,
    })
    if (info) return info
    // return getLocalPicUrl({ musicInfo, isRefresh, listId })
  } else {
    // return getOnlinePicUrl({ musicInfo, isRefresh, listId })
  }
  const info = await getOnlinePicUrl({ musicInfo, isRefresh })
  return info

  // if ('progress' in musicInfo) {
  //   return getDownloadPicUrl({ musicInfo, isRefresh, listId })
  // } else if (musicInfo.source == 'local') {
  //   return getLocalPicUrl({ musicInfo, isRefresh, listId })
  // } else {
  //   return getOnlinePicUrl({ musicInfo, isRefresh, listId })
  // }
}

export const getLyricInfo = async ({
  musicInfo,
  isRefresh = false,
}: {
  musicInfo: AnyListen.Music.MusicInfo
  isRefresh?: boolean
}): Promise<AnyListen.IPCMusic.MusicLyricInfo> => {
  if (musicInfo.isLocal) {
    const info = await getLocalLyric({
      musicInfo,
      isRefresh,
    })
    if (info) return { ...info, info: await buildLyricInfo(info.info) }
    // return getLocalLyricInfo({ musicInfo, isRefresh })
  } else {
    // return getOnlineLyricInfo({ musicInfo, isRefresh })
  }
  const info = await getOnlineLyric({ musicInfo, isRefresh })
  return { ...info, info: await buildLyricInfo(info.info) }
  // if ('progress' in musicInfo) {
  //   return getDownloadLyricInfo({ musicInfo, isRefresh })
  // } else if (musicInfo.source == 'local') {
  //   return getLocalLyricInfo({ musicInfo, isRefresh })
  // } else {
  //   return getOnlineLyricInfo({ musicInfo, isRefresh })
  // }
}
