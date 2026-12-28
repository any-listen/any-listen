import { useEffect, useRef, useState } from 'react'
import { Animated, Easing } from 'react-native'

import { usePlaying } from '@/viewModules/player/reactive'

/**
 * 播放/暂停状态切换时给播放按钮一个轻量的缩放脉冲，使用原生驱动。
 */
export const usePlayingPulse = () => {
  const playing = usePlaying()
  const [scale] = useState(() => new Animated.Value(1))
  const prevPlayingRef = useRef(playing)

  useEffect(() => {
    // 首次挂载不播放入场动画，仅在播放状态真正变化时触发脉冲
    if (prevPlayingRef.current === playing) return
    prevPlayingRef.current = playing
    const animation = Animated.sequence([
      Animated.timing(scale, {
        toValue: 0.86,
        duration: 90,
        easing: Easing.out((value) => Easing.quad(value)),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        tension: 140,
        useNativeDriver: true,
      }),
    ])
    animation.start()
    return () => {
      animation.stop()
    }
  }, [playing, scale])

  return { playing, scale }
}
