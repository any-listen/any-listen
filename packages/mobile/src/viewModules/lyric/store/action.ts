import { dbService } from '@/modules/dbService'

export { setLines, setOffset, setText } from './commit'

export const setMusicLyric = async (id: string, info: AnyListen.Music.LyricInfo) => {
  return dbService.editedLyricSave(id, info)
}
export const removeMusicLyric = async (id: string) => {
  return dbService.editedLyricRemove([id])
}
export const clearMusicLyric = async () => {
  return dbService.rawLyricClear()
}
