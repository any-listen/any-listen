import { playIndex } from '@/viewModules/player/actions'
import { removePlayListMusic } from '@/viewModules/player/store/actions'

/** 播放播放列表中的指定项 */
export const playPlaylistIndex = (index: number) => {
  playIndex(index)
}

/** 从播放列表移除指定歌曲 */
export const removePlaylistItem = (itemId: string) => {
  void removePlayListMusic([itemId])
}
