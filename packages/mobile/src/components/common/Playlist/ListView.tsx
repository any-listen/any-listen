import { memo, useCallback, useMemo, useState } from 'react'
import { FlatList, type ListRenderItem } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { getPlayIndex } from '@/viewModules/player/reactive'

import { createPlaylistItemLayout, playlistKeyExtractor, usePlaylistItemHeight } from './config'
import PlaylistRow from './Row'

const useStyles = createStyleHook({
  list: {
    flex: 1,
  },
})

export interface PlaylistListProps {
  playList: AnyListen.Player.PlayMusicInfo[]
  paddingTop: number
  paddingBottom: number
  onMore?: (info: AnyListen.Player.PlayMusicInfo) => void
}

const PlaylistList = memo(({ playList, paddingTop, paddingBottom, onMore }: PlaylistListProps) => {
  const styles = useStyles()
  const itemHeight = usePlaylistItemHeight()

  // 列表首次挂载（首次有数据）时定位到当前播放项；之后播放项变化由各行自行订阅更新
  const [initialScrollIndex] = useState(() => {
    const index = getPlayIndex()
    return index >= 0 && index < playList.length ? index : undefined
  })

  const contentContainerStyle = useMemo(() => ({ paddingTop, paddingBottom }), [paddingTop, paddingBottom])
  const getItemLayout = useMemo(() => createPlaylistItemLayout(itemHeight), [itemHeight])

  const renderItem = useCallback<ListRenderItem<AnyListen.Player.PlayMusicInfo>>(
    ({ item, index }) => <PlaylistRow info={item} index={index} onMore={onMore} />,
    [onMore]
  )

  return (
    <FlatList<AnyListen.Player.PlayMusicInfo>
      style={styles.list}
      contentContainerStyle={contentContainerStyle}
      data={playList}
      keyExtractor={playlistKeyExtractor}
      renderItem={renderItem}
      getItemLayout={getItemLayout}
      initialScrollIndex={initialScrollIndex}
      initialNumToRender={12}
      maxToRenderPerBatch={10}
      windowSize={7}
      updateCellsBatchingPeriod={50}
      removeClippedSubviews
      showsVerticalScrollIndicator={false}
    />
  )
})

PlaylistList.displayName = 'PlaylistList'

export default PlaylistList
