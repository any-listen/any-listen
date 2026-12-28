import { useEffect, useMemo, useState, type ComponentProps } from 'react'
import { Animated } from 'react-native'

export const usePlayingAnimation = (playing: boolean) => {
  const [picOpacity] = useState(() => new Animated.Value(playing ? 0.1 : 1))
  const [playIconProgress] = useState(() => new Animated.Value(playing ? 1 : 0))

  useEffect(() => {
    if (playing) playIconProgress.setValue(0)
    // 两个动画由同一个 playing 状态驱动，使用 parallel 保证同时启动，同时保留各自原有动画时长
    const anim = Animated.parallel([
      Animated.timing(picOpacity, {
        toValue: playing ? 0.1 : 1,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(playIconProgress, {
        toValue: playing ? 1 : 0,
        duration: playing ? 250 : 200,
        useNativeDriver: true,
      }),
    ])
    anim.start()
    return () => {
      anim.stop()
    }
  }, [playing, picOpacity, playIconProgress])

  const picStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(() => ({ opacity: picOpacity }), [picOpacity])

  const playIconStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: playIconProgress,
      transform: [
        {
          scale: playIconProgress.interpolate({ inputRange: [0, 1], outputRange: [1.6, 1] }),
        },
      ],
    }),
    [playIconProgress]
  )

  return { picStyle, playIconStyle }
}
