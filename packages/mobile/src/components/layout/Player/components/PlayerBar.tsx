import { memo, useMemo, type ComponentProps } from 'react'
import { Animated } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { PLAYER_HEIGHT, PLAYER_MARGIN } from '@/shared/constants'

import { usePlaylistDrawerPanResponder } from '../hooks/usePlaylistDrawerPanResponder'
import { useSwipeSwitch } from '../hooks/useSwipeSwitch'
import ControlBtn from './ControlBtn'
import Pic from './Pic'
import PlayerBarBackground from './PlayerBarBackground'
import PlayerBarShadow from './PlayerBarShadow'
import PlayInfo from './PlayInfo'

interface PlayerBarProps {
  progress: Animated.Value
  drawerOpacity: Animated.AnimatedInterpolation<number>
  bottomOffset: number
  travelDistance: number
  onDrawerBegin: () => void
  onDrawerUpdate: (dy: number) => void
  onDrawerEnd: (dy: number, vy: number) => void
}

const PlayerBar = memo(
  ({ progress, drawerOpacity, bottomOffset, travelDistance, onDrawerBegin, onDrawerUpdate, onDrawerEnd }: PlayerBarProps) => {
    const styles = useStyle()
    const barHeight = styles.bar.height
    const {
      animatedStyle: swipeStyle,
      shadowOpacity: swipeShadowOpacity,
      handleLayout: handleSwipeLayout,
      panHandlers: swipePanHandlers,
    } = useSwipeSwitch()
    const drawerPanHandlers = usePlaylistDrawerPanResponder({
      onBegin: onDrawerBegin,
      onUpdate: onDrawerUpdate,
      onEnd: onDrawerEnd,
    })

    const barTranslateY = useMemo(
      () =>
        progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -travelDistance],
          extrapolate: 'clamp',
        }),
      [progress, travelDistance]
    )

    const barAnimatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
      () => ({
        transform: [{ translateY: barTranslateY }],
      }),
      [barTranslateY]
    )

    const barContainerStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
      () => [styles.bar, { bottom: bottomOffset }, barAnimatedStyle],
      [styles.bar, bottomOffset, barAnimatedStyle]
    )

    const contentStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
      () => [styles.content, swipeStyle],
      [styles.content, swipeStyle]
    )

    return (
      <Animated.View style={barContainerStyle} {...drawerPanHandlers}>
        <Animated.View style={contentStyle} onLayout={handleSwipeLayout} {...swipePanHandlers}>
          <PlayerBarShadow barHeight={barHeight} drawerOpacity={drawerOpacity} swipeShadowOpacity={swipeShadowOpacity} />
          <PlayerBarBackground />
          <Pic />
          <PlayInfo />
          <ControlBtn />
        </Animated.View>
      </Animated.View>
    )
  }
)

PlayerBar.displayName = 'PlayerBar'

export default PlayerBar

const useStyle = createStyleHook({
  bar: {
    height: PLAYER_HEIGHT,
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: PLAYER_MARGIN,
    zIndex: 1,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
})
