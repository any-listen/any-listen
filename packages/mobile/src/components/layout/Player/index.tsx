import { memo, useCallback, useEffect, useMemo, type ComponentProps } from 'react'
import { Animated, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook, useReady } from '@/app/hooks'
import { showPlayerBarGuide } from '@/components/apis/noviceGuide'
import { navigationEvent } from '@/navigation/event'
import { PLAY_DETAIL_SCREEN } from '@/navigation/screenNames'
import { usePlaybarPlaylistOpen, usePlaybarVisible } from '@/viewModules/page/reactive'
import { setPlaybarPlaylistOpen, setPlaybarRect } from '@/viewModules/page/store/commit'
import { useHasPlayMusicInfo } from '@/viewModules/player/reactive'

import { useVisibilityAnimation } from '../hooks/useVisibilityAnimation'
import PlayerBackdrop from './components/PlayerBackdrop'
import PlayerBar from './components/PlayerBar'
import PlaylistDrawer from './components/PlaylistDrawer'
import { usePlayerMetrics } from './hooks/usePlayerMetrics'
import { usePlaylistDrawerController } from './hooks/usePlaylistDrawerController'

const Player = memo(() => {
  const styles = useStyle()
  const ready = useReady()
  const hasPlayMusicInfo = useHasPlayMusicInfo()
  const playbarVisible = usePlaybarVisible()
  const playlistOpen = usePlaybarPlaylistOpen()
  const visible = hasPlayMusicInfo && playbarVisible
  const {
    drawerHeight,
    bottomOffset,
    drawerTravelDistance,
    playlistDrawerHeight,
    listPaddingTop,
    listPaddingBottom,
    hideOffset,
  } = usePlayerMetrics()

  useEffect(() => {
    if (!visible) setPlaybarPlaylistOpen(false)
  }, [visible])

  useEffect(() => {
    if (!ready || !visible) return
    void showPlayerBarGuide()
    return navigationEvent.on('routeFocus', (route) => {
      if (route === PLAY_DETAIL_SCREEN) return
      void showPlayerBarGuide()
    })
  }, [ready, visible])

  const visibilityStyle = useVisibilityAnimation(visible, hideOffset)
  const {
    progress: drawerProgress,
    opacity: drawerOpacity,
    mounted: playlistMounted,
    beginDrag: beginPlaylistDrag,
    updateDrag: updatePlaylistDrag,
    endDrag: endPlaylistDrag,
  } = usePlaylistDrawerController({
    open: playlistOpen,
    height: drawerTravelDistance,
    onOpenChange: setPlaybarPlaylistOpen,
  })
  const containerStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.container, { height: drawerHeight }],
    [styles.container, drawerHeight]
  )

  const rootStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => [containerStyle, visibilityStyle],
    [containerStyle, visibilityStyle]
  )

  const handlePlaybarLayout = useCallback((event: LayoutChangeEvent) => {
    const { x, y, width, height } = event.nativeEvent.layout
    setPlaybarRect({ x, y, width, height })
  }, [])

  return (
    <>
      <PlayerBackdrop drawerOpacity={drawerOpacity} interactive={playlistOpen} />
      <Animated.View style={rootStyle} pointerEvents={visible ? 'box-none' : 'none'} onLayout={handlePlaybarLayout}>
        <PlaylistDrawer
          progress={drawerProgress}
          opacity={drawerOpacity}
          height={playlistDrawerHeight}
          translateDistance={drawerTravelDistance}
          listPaddingTop={listPaddingTop}
          listPaddingBottom={listPaddingBottom}
          open={playlistOpen}
          mounted={playlistMounted}
        />
        <PlayerBar
          progress={drawerProgress}
          drawerOpacity={drawerOpacity}
          bottomOffset={bottomOffset}
          travelDistance={drawerTravelDistance}
          onDrawerBegin={beginPlaylistDrag}
          onDrawerUpdate={updatePlaylistDrag}
          onDrawerEnd={endPlaylistDrag}
        />
      </Animated.View>
    </>
  )
})

Player.displayName = 'Player'

const useStyle = createStyleHook({
  container: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 0,
  },
})

export default Player
