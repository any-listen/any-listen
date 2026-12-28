import { memo, useMemo, type ComponentProps } from 'react'
import { Animated, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Playlist from '@/components/common/Playlist'
import { useColors } from '@/viewModules/theme/reactive'

import { createPlayerPanelShadow, PLAYER_PANEL_RADIUS } from '../shared'

interface PlaylistDrawerProps {
  progress: Animated.Value
  opacity: Animated.AnimatedInterpolation<number>
  height: number
  translateDistance: number
  listPaddingTop: number
  listPaddingBottom: number
  open: boolean
  mounted: boolean
}

const PlaylistDrawer = memo(
  ({ progress, opacity, height, translateDistance, listPaddingTop, listPaddingBottom, open, mounted }: PlaylistDrawerProps) => {
    const styles = useStyle()
    const colors = useColors()

    const translateY = useMemo(
      () =>
        progress.interpolate({
          inputRange: [0, 1],
          outputRange: [translateDistance, 0],
          extrapolate: 'clamp',
        }),
      [progress, translateDistance]
    )

    const animatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
      () => ({
        opacity,
        transform: [{ translateY }],
      }),
      [opacity, translateY]
    )

    const panelStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.panel,
        {
          height,
          backgroundColor: colors['--color-floating-background'],
          borderColor: colors['--color-primary-dark-200-alpha-900'],
          // 阴影覆盖整个抽屉，保证播放栏区域也能显示播放列表阴影
          ...createPlayerPanelShadow(colors['--color-box-shadow']),
        },
      ],
      [styles.panel, height, colors]
    )

    return (
      <Animated.View pointerEvents={open ? 'auto' : 'none'} style={[panelStyle, animatedStyle]}>
        {mounted || open ? <Playlist paddingTop={listPaddingTop} paddingBottom={listPaddingBottom} /> : null}
      </Animated.View>
    )
  }
)

PlaylistDrawer.displayName = 'PlaylistDrawer'

export default PlaylistDrawer

const useStyle = createStyleHook({
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 0.2,
    ...PLAYER_PANEL_RADIUS,
  },
})
