import { isValidLyric } from '@any-listen/common/tools'

import { services } from './shared'
import { findMusic } from './tools'
import { buildExtSourceId, getExtSource } from './utils'

export const lyricSearch = async ({
  extensionId,
  source,
  name,
  artist,
  interval,
}: {
  extensionId: string
  source: string
  name: string
  artist?: string
  interval?: number
}): Promise<AnyListen.IPCExtension.LyricSearchResult[]> => {
  // console.log(extensionId, source, name, artist, interval)
  if (!name.trim().length) return []
  return services.extensionService
    .resourceAction('lyricSearch', {
      extensionId,
      source,
      name,
      artist,
      interval,
    })
    .then((result) => {
      // console.log(result)
      return result
    })
}
export const getLyric = async ({
  extensionId,
  source,
  id,
}: {
  extensionId: string
  source: string
  id: string
}): Promise<AnyListen.Music.LyricInfo> => {
  return services.extensionService
    .resourceAction('lyricDetail', {
      extensionId,
      source,
      id,
    })
    .then((result) => {
      // console.log(result)
      return result
    })
}

export const getMusicLyricByExtensionSource = async ({
  extensionId,
  source,
  musicInfo,
}: {
  extensionId: string
  source: string
  musicInfo: AnyListen.Music.MusicInfoOnline
}): Promise<AnyListen.Music.LyricInfo> => {
  return services.extensionService
    .resourceAction('musicLyric', {
      extensionId,
      source,
      musicInfo,
    })
    .then((result) => {
      // console.log(result)
      if (!isValidLyric(result.lyric)) throw new Error('Get music lyric failed')
      return result
    })
}

const handleGetMusicLyric = async (
  {
    musicInfo,
  }: {
    musicInfo: AnyListen.Music.MusicInfoOnline
  },
  excludeList: string[] = []
): Promise<AnyListen.Music.LyricInfo> => {
  const source = getExtSource('musicLyric', excludeList, musicInfo.meta.source)
  if (!source) throw new Error('Get url failed, no, source')
  return getMusicLyricByExtensionSource({
    extensionId: source.extensionId,
    source: source.id,
    musicInfo,
  }).catch(async (e) => {
    console.error(e)
    excludeList.push(buildExtSourceId(source.extensionId, source.id))
    return handleGetMusicLyric({ musicInfo }, excludeList)
  })
}

export const getMusicLyric = async (data: { musicInfo: AnyListen.Music.MusicInfo }): Promise<AnyListen.Music.LyricInfo> => {
  return findMusic(data.musicInfo, async (musicInfo) => {
    return handleGetMusicLyric({ musicInfo })
  })
}
