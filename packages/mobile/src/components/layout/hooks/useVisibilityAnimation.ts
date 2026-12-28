import { useEffect, useMemo, useRef, useState, type ComponentProps } from 'react'
import { Animated, Easing } from 'react-native'

const SHOW_DURATION = 220
const HIDE_DURATION = 180
const HIDDEN_PROGRESS = 0
const VISIBLE_PROGRESS = 1

const cubicEasing = (value: number) => Easing.cubic(value)
const SHOW_EASING = Easing.out(cubicEasing)
const HIDE_EASING = Easing.in(cubicEasing)

export const useVisibilityAnimation = (visible: boolean, hiddenOffset: number) => {
  const [progress] = useState(() => new Animated.Value(visible ? VISIBLE_PROGRESS : HIDDEN_PROGRESS))
  const prevVisibleRef = useRef(visible)

  useEffect(() => {
    if (prevVisibleRef.current === visible) return
    prevVisibleRef.current = visible
    const animation = Animated.timing(progress, {
      toValue: visible ? VISIBLE_PROGRESS : HIDDEN_PROGRESS,
      duration: visible ? SHOW_DURATION : HIDE_DURATION,
      easing: visible ? SHOW_EASING : HIDE_EASING,
      useNativeDriver: true,
    })
    animation.start()
    return () => {
      animation.stop()
    }
  }, [visible, progress])

  const translateY = useMemo(
    () =>
      progress.interpolate({
        inputRange: [HIDDEN_PROGRESS, VISIBLE_PROGRESS],
        outputRange: [hiddenOffset, 0],
      }),
    [progress, hiddenOffset]
  )

  const animatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: progress,
      transform: [{ translateY }],
    }),
    [progress, translateY]
  )

  return animatedStyle
}
