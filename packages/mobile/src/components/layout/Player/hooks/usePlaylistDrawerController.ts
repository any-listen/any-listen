import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, BackHandler, Easing } from 'react-native'

const OPEN_DURATION = 240
const CLOSE_DURATION = 190
const OPEN_VELOCITY = 0.35
const TRIGGER_THRESHOLD = 56
const START_OPEN_PROGRESS = 0.5
// 收起时列表面板会贴近播放栏底部，淡入避免底部安全区位置出现突兀的内容
const FADE_IN_END = 0.15

const cubicEasing = (value: number) => Easing.cubic(value)
const OPEN_EASING = Easing.out(cubicEasing)
const CLOSE_EASING = Easing.in(cubicEasing)

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

interface UsePlaylistDrawerControllerOptions {
  open: boolean
  height: number
  onOpenChange: (open: boolean) => void
}

export const usePlaylistDrawerController = ({ open, height, onOpenChange }: UsePlaylistDrawerControllerOptions) => {
  const [progress] = useState(() => new Animated.Value(open ? 1 : 0))
  const [mounted, setMounted] = useState(open)
  const opacity = useMemo(
    () =>
      progress.interpolate({
        inputRange: [0, FADE_IN_END, 1],
        outputRange: [0, 1, 1],
        extrapolate: 'clamp',
      }),
    [progress]
  )

  const currentProgressRef = useRef(open ? 1 : 0)
  const dragStartProgressRef = useRef(open ? 1 : 0)
  const animationRef = useRef<Animated.CompositeAnimation | null>(null)
  const logicalOpenRef = useRef(open)
  const heightRef = useRef(height)
  const onOpenChangeRef = useRef(onOpenChange)

  useEffect(() => {
    heightRef.current = height
    onOpenChangeRef.current = onOpenChange
  }, [height, onOpenChange])

  useEffect(() => {
    const listenerId = progress.addListener(({ value }) => {
      currentProgressRef.current = value
    })
    return () => {
      progress.removeListener(listenerId)
    }
  }, [progress])

  const animateTo = useCallback(
    (targetOpen: boolean) => {
      animationRef.current?.stop()
      const toValue = targetOpen ? 1 : 0
      const animation = Animated.timing(progress, {
        toValue,
        duration: targetOpen ? OPEN_DURATION : CLOSE_DURATION,
        easing: targetOpen ? OPEN_EASING : CLOSE_EASING,
        useNativeDriver: false,
      })
      animationRef.current = animation
      animation.start(({ finished }) => {
        if (animationRef.current === animation) animationRef.current = null
        if (!finished) return
        currentProgressRef.current = toValue
        setMounted(targetOpen)
      })
    },
    [progress]
  )

  useEffect(() => {
    if (logicalOpenRef.current === open) return
    logicalOpenRef.current = open
    animateTo(open)
  }, [open, animateTo])

  const beginDrag = useCallback(() => {
    animationRef.current?.stop()
    animationRef.current = null
    dragStartProgressRef.current = currentProgressRef.current
    setMounted(true)
  }, [])

  const updateDrag = useCallback(
    (dy: number) => {
      const drawerHeight = heightRef.current
      if (!drawerHeight) return
      const nextProgress = clamp(dragStartProgressRef.current - dy / drawerHeight, 0, 1)
      currentProgressRef.current = nextProgress
      progress.setValue(nextProgress)
    },
    [progress]
  )

  const endDrag = useCallback(
    (dy: number, vy: number) => {
      const drawerHeight = heightRef.current
      if (!drawerHeight) return
      const currentProgress = clamp(dragStartProgressRef.current - dy / drawerHeight, 0, 1)
      const startedOpen = dragStartProgressRef.current >= START_OPEN_PROGRESS

      let shouldOpen: boolean
      if (vy <= -OPEN_VELOCITY) {
        shouldOpen = true
      } else if (vy >= OPEN_VELOCITY) {
        shouldOpen = false
      } else if (startedOpen) {
        shouldOpen = (1 - currentProgress) * drawerHeight < TRIGGER_THRESHOLD
      } else {
        shouldOpen = currentProgress * drawerHeight >= TRIGGER_THRESHOLD
      }

      logicalOpenRef.current = shouldOpen
      onOpenChangeRef.current(shouldOpen)
      animateTo(shouldOpen)
    },
    [animateTo]
  )

  useEffect(() => {
    if (!open) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      logicalOpenRef.current = false
      onOpenChangeRef.current(false)
      animateTo(false)
      return true
    })
    return () => {
      subscription.remove()
    }
  }, [open, animateTo])

  useEffect(() => {
    return () => {
      animationRef.current?.stop()
      animationRef.current = null
    }
  }, [])

  return {
    progress,
    opacity,
    mounted,
    beginDrag,
    updateDrag,
    endDrag,
  }
}
