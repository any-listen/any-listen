import { useEffect, useState } from 'react'
import { Animated } from 'react-native'

const IDLE_SCALE = 1
const DRAGGING_SCALE = 1.35
const SPRING_CONFIG = { friction: 6, tension: 140 }

/**
 * 拖拽时放大滑块，使用原生驱动避免逐帧回调 JS。
 */
export const useThumbScale = (dragging: boolean) => {
  const [thumbScale] = useState(() => new Animated.Value(IDLE_SCALE))

  useEffect(() => {
    const animation = Animated.spring(thumbScale, {
      toValue: dragging ? DRAGGING_SCALE : IDLE_SCALE,
      ...SPRING_CONFIG,
      useNativeDriver: true,
    })
    animation.start()
    return () => {
      animation.stop()
    }
  }, [dragging, thumbScale])

  return thumbScale
}
