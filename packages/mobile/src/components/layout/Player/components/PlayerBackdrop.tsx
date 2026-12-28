import { memo, useMemo, type ComponentProps } from 'react'
import { Animated } from 'react-native'

import { createStyleHook } from '@/app/hooks'

const BACKDROP_MAX_OPACITY = 0.45

interface PlayerBackdropProps {
  drawerOpacity: Animated.AnimatedInterpolation<number>
  interactive: boolean
}

const PlayerBackdrop = memo(({ drawerOpacity, interactive }: PlayerBackdropProps) => {
  const styles = useStyle()

  const opacity = useMemo(
    () =>
      drawerOpacity.interpolate({
        inputRange: [0, 1],
        outputRange: [0, BACKDROP_MAX_OPACITY],
        extrapolate: 'clamp',
      }),
    [drawerOpacity]
  )

  const backdropStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => [styles.backdrop, { opacity }],
    [styles.backdrop, opacity]
  )

  return <Animated.View pointerEvents={interactive ? 'auto' : 'none'} style={backdropStyle} />
})

PlayerBackdrop.displayName = 'PlayerBackdrop'

export default PlayerBackdrop

const useStyle = createStyleHook({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
  },
})
