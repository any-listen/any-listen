/* eslint-disable @typescript-eslint/unbound-method */
import { useEffect, useMemo, useState, type ComponentProps } from 'react'
import { Animated, Easing } from 'react-native'

const DEFAULT_DURATION = 280
const DEFAULT_HIDDEN_SCALE = 1.04

export const useRevealAnimation = (ready: boolean, hiddenScale = DEFAULT_HIDDEN_SCALE, duration = DEFAULT_DURATION) => {
  const [progress] = useState(() => new Animated.Value(ready ? 1 : 0))

  useEffect(() => {
    if (!ready) return
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    })
    animation.start()
    return () => {
      animation.stop()
    }
  }, [duration, progress, ready])

  return useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: progress,
      transform: [
        {
          scale: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [hiddenScale, 1],
          }),
        },
      ],
    }),
    [hiddenScale, progress]
  )
}
