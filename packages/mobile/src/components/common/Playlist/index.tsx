import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Empty from '@/components/material/Empty'
import { usePlayList } from '@/viewModules/player/reactive'

import { usePlaylistMenu } from './hooks/usePlaylistMenu'
import PlaylistList from './ListView'
import PlaylistMenu from './Menu'

const useStyles = createStyleHook({
  root: {
    flex: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
})

export interface PlaylistProps {
  paddingTop?: number
  paddingBottom?: number
}

const Playlist = memo(({ paddingTop = 0, paddingBottom = 0 }: PlaylistProps) => {
  const styles = useStyles()
  const playList = usePlayList()
  const { menuVisible, menuInfo, openMenu, handleVisibleChange } = usePlaylistMenu()

  return (
    <View style={styles.root}>
      {playList.length ? (
        <PlaylistList playList={playList} paddingTop={paddingTop} paddingBottom={paddingBottom} onMore={openMenu} />
      ) : (
        <Empty style={styles.empty} />
      )}
      <PlaylistMenu visible={menuVisible} info={menuInfo} onVisibleChange={handleVisibleChange} />
    </View>
  )
})

Playlist.displayName = 'Playlist'

export default Playlist
