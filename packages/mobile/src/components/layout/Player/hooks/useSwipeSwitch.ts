/* eslint-disable @typescript-eslint/unbound-method */
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react'
import {
  Animated,
  Easing,
  PanResponder,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type PanResponderGestureState,
} from 'react-native'

import { skipNext, skipPrev } from '@/viewModules/player/actions'

const SWIPE_START_THRESHOLD = 8
const SWIPE_SWITCH_THRESHOLD = 56
const SWIPE_SWITCH_VELOCITY = 0.3
const SLIDE_OUT_DURATION = 140
const SLIDE_IN_DURATION = 180
const SLIDE_FADE_DISTANCE = 120
const SWIPE_SHADOW_DISTANCE = 32
const FALLBACK_BAR_WIDTH = 300
const BAR_HORIZONTAL_MARGIN = 20
const MIN_OPACITY = 0.35

const SLIDE_EASING = Easing.out(Easing.cubic)
const SPRING_CONFIG = { friction: 7, tension: 80 }

type SwipeDirection = 1 | -1

const switchMusic = (direction: SwipeDirection) => {
  if (direction < 0) void skipNext()
  else void skipPrev()
}

export const useSwipeSwitch = () => {
  const [translateX] = useState(() => new Animated.Value(0))
  // 仅用于动画回调与手势判断，使用 ref 避免 State 更新触发重渲染及 PanResponder 重建
  const barWidthRef = useRef(FALLBACK_BAR_WIDTH)
  const isAnimatingRef = useRef(false)
  const contentOpacity = useMemo(
    () =>
      translateX.interpolate({
        inputRange: [-SLIDE_FADE_DISTANCE, 0, SLIDE_FADE_DISTANCE],
        outputRange: [MIN_OPACITY, 1, MIN_OPACITY],
        extrapolate: 'clamp',
      }),
    [translateX]
  )
  // 阴影跟随位移变化，回弹归位时同步淡出，避免停下后再延时消失
  const shadowOpacity = useMemo(
    () =>
      translateX.interpolate({
        inputRange: [-SWIPE_SHADOW_DISTANCE, 0, SWIPE_SHADOW_DISTANCE],
        outputRange: [1, 0, 1],
        extrapolate: 'clamp',
      }),
    [translateX]
  )

  useEffect(() => {
    return () => {
      translateX.stopAnimation()
    }
  }, [translateX])

  const resetPosition = useCallback(() => {
    Animated.spring(translateX, {
      toValue: 0,
      ...SPRING_CONFIG,
      useNativeDriver: false,
    }).start()
  }, [translateX])

  const slideOutAndSwitch = useCallback(
    (direction: SwipeDirection) => {
      if (isAnimatingRef.current) return
      isAnimatingRef.current = true
      // 加上左右边距，确保整个播放栏完全滑出屏幕
      const distance = barWidthRef.current + BAR_HORIZONTAL_MARGIN
      Animated.timing(translateX, {
        toValue: direction * distance,
        duration: SLIDE_OUT_DURATION,
        easing: SLIDE_EASING,
        useNativeDriver: false,
      }).start(({ finished }) => {
        if (!finished) {
          isAnimatingRef.current = false
          return
        }
        switchMusic(direction)
        // 新歌曲从另一侧滑入
        translateX.setValue(-direction * distance)
        Animated.timing(translateX, {
          toValue: 0,
          duration: SLIDE_IN_DURATION,
          easing: SLIDE_EASING,
          useNativeDriver: false,
        }).start(() => {
          isAnimatingRef.current = false
        })
      })
    },
    [translateX]
  )

  const shouldSetPanResponder = useCallback((_: GestureResponderEvent, gestureState: PanResponderGestureState) => {
    if (isAnimatingRef.current) return false
    const absDx = Math.abs(gestureState.dx)
    return absDx > SWIPE_START_THRESHOLD && absDx > Math.abs(gestureState.dy)
  }, [])

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: shouldSetPanResponder,
        onMoveShouldSetPanResponderCapture: shouldSetPanResponder,
        onPanResponderGrant: () => {
          translateX.stopAnimation()
        },
        onPanResponderMove: (_, gestureState) => {
          translateX.setValue(gestureState.dx)
        },
        onPanResponderRelease: (_, gestureState) => {
          if (gestureState.dx <= -SWIPE_SWITCH_THRESHOLD || gestureState.vx <= -SWIPE_SWITCH_VELOCITY) {
            slideOutAndSwitch(-1)
          } else if (gestureState.dx >= SWIPE_SWITCH_THRESHOLD || gestureState.vx >= SWIPE_SWITCH_VELOCITY) {
            slideOutAndSwitch(1)
          } else {
            resetPosition()
          }
        },
        onPanResponderTerminate: resetPosition,
        onPanResponderTerminationRequest: () => false,
      }),
    [resetPosition, shouldSetPanResponder, slideOutAndSwitch, translateX]
  )

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    barWidthRef.current = event.nativeEvent.layout.width
  }, [])

  const animatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      transform: [{ translateX }],
      opacity: contentOpacity,
    }),
    [translateX, contentOpacity]
  )

  return {
    animatedStyle,
    shadowOpacity,
    handleLayout,
    panHandlers: panResponder.panHandlers,
  }
}
