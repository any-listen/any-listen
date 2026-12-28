import { appState } from '@/app'
import { dbService } from '@/modules/dbService'
import { existsFile, joinPath, Dirs, mkdir } from '@/shared/nativeModules/fileSystem'
import { workers } from '@/worker'

export const existTimeExp = /\[\d{1,2}:.*\d{1,4}\]/

export const getLocalFilePath = async (musicInfo: AnyListen.Music.MusicInfoLocal) => {
  return (await existsFile(musicInfo.meta.filePath)) ? musicInfo.meta.filePath : null
}

export const getTempDir = async () => {
  const tempDir = joinPath(Dirs.CacheDir, 'anylisten_temp')
  await mkdir(tempDir)
  return tempDir
}

export const getCachedLyricInfo = async (musicInfo: AnyListen.Music.MusicInfo): Promise<AnyListen.Music.LyricInfo | null> => {
  let lrcInfo = await dbService.getPlayerLyric(musicInfo.id)
  // lrcInfo = {} as unknown as AnyListen.Player.LyricInfo
  if (existTimeExp.test(lrcInfo.lyric)) {
    return lrcInfo
  }
  return null
}

export const saveLyricInfo = async (musicInfo: AnyListen.Music.MusicInfo, info: AnyListen.Music.LyricInfo) => {
  await dbService.rawLyricSave(musicInfo.id, info)
}

export const buildLyricInfo = async (lyricInfo: AnyListen.Music.LyricInfo): Promise<AnyListen.Music.LyricInfo> => {
  if (appState.appSetting['player.isS2t']) {
    return workers.main.lyricS2T(lyricInfo)
  }
  return lyricInfo
}
