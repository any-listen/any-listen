import { createStyleHook } from '@/app/hooks'

/** 播放列表项高度（未缩放） */
export const PLAYLIST_ITEM_HEIGHT = 64

const useItemHeightStyles = createStyleHook({
  item: {
    height: PLAYLIST_ITEM_HEIGHT,
  },
})

/** 按当前字号/窗口尺寸缩放后的列表项高度，供 FlatList 的 getItemLayout 使用 */
export const usePlaylistItemHeight = () => useItemHeightStyles().item.height

export const playlistKeyExtractor = (item: AnyListen.Player.PlayMusicInfo) => item.itemId

export const createPlaylistItemLayout = (itemHeight: number) => {
  return (_data: ArrayLike<AnyListen.Player.PlayMusicInfo> | null | undefined, index: number) => ({
    length: itemHeight,
    offset: itemHeight * index,
    index,
  })
}

export const getPlaylistItemMetaText = (musicInfo: AnyListen.Player.PlayMusicInfo['musicInfo']) => {
  return [musicInfo.singer, musicInfo.meta.albumName].filter(Boolean).join(' · ')
}
