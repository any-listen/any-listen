import { memo } from 'react'

import { useIsCurrentPlayIndex } from '@/viewModules/player/reactive'

import { playPlaylistIndex } from './actions'
import ListItem from './ListItem'

export interface PlaylistRowProps {
  info: AnyListen.Player.PlayMusicInfo
  index: number
  onMore?: (info: AnyListen.Player.PlayMusicInfo) => void
}

/**
 * 播放项的行绑定：订阅自身是否为当前播放项，避免播放进度/索引变化触发整个列表重渲染
 */
const PlaylistRow = memo(({ info, index, onMore }: PlaylistRowProps) => {
  const playing = useIsCurrentPlayIndex(index)

  return <ListItem info={info} index={index} playing={playing} onPress={playPlaylistIndex} onMore={onMore} />
})

PlaylistRow.displayName = 'PlaylistRow'

export default PlaylistRow
