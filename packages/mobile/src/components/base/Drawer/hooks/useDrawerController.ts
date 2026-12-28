import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Animated, BackHandler } from 'react-native'

import { CLOSE_DURATION_RATIO, CLOSE_EASING, OPEN_EASING, OPEN_VELOCITY } from '../constants'
import type { DrawerSide } from '../types'
import { clamp, getCloseProgress, getOpenProgress } from '../utils'

interface UseDrawerControllerOptions {
  side: DrawerSide
  panelWidth: number
  triggerThreshold: number
  animationDuration: number
  onOpen?: () => void
  onClose?: () => void
  onOpenChange?: (open: boolean) => void
  onOpenStart?: () => void
  onCloseEnd?: () => void
}

export const useDrawerController = ({
  side,
  panelWidth,
  triggerThreshold,
  animationDuration,
  onOpen,
  onClose,
  onOpenChange,
  onOpenStart,
  onCloseEnd,
}: UseDrawerControllerOptions) => {
  const [progress] = useState(() => new Animated.Value(0))
  const [visible, setVisible] = useState(false)
  const [contentMounted, setContentMounted] = useState(false)

  const visibleRef = useRef(false)
  const openStateRef = useRef(false)
  const openingStartedRef = useRef(false)
  const dragProgressRef = useRef(0)
  const dragStartProgressRef = useRef(0)
  const animationRef = useRef<Animated.CompositeAnimation | null>(null)
  const prevSideRef = useRef(side)

  // 异步回调中读取最新的回调函数
  const onOpenRef = useRef(onOpen)
  const onCloseRef = useRef(onClose)
  const onOpenChangeRef = useRef(onOpenChange)
  const onOpenStartRef = useRef(onOpenStart)
  const onCloseEndRef = useRef(onCloseEnd)

  useEffect(() => {
    onOpenRef.current = onOpen
    onCloseRef.current = onClose
    onOpenChangeRef.current = onOpenChange
    onOpenStartRef.current = onOpenStart
    onCloseEndRef.current = onCloseEnd
  }, [onClose, onCloseEnd, onOpen, onOpenChange, onOpenStart])

  const show = useCallback(() => {
    if (visibleRef.current) return
    visibleRef.current = true
    setVisible(true)
  }, [])

  const hide = useCallback(() => {
    if (!visibleRef.current) return
    visibleRef.current = false
    setVisible(false)
  }, [])

  const setOpenState = useCallback((open: boolean) => {
    if (openStateRef.current === open) return
    openStateRef.current = open
    if (open) {
      onOpenRef.current?.()
    } else {
      onCloseRef.current?.()
    }
    onOpenChangeRef.current?.(open)
  }, [])

  const startOpening = useCallback(() => {
    if (openingStartedRef.current) return
    openingStartedRef.current = true
    onOpenStartRef.current?.()
  }, [])

  const resetOpening = useCallback(() => {
    openingStartedRef.current = false
  }, [])

  const animateTo = useCallback(
    (toValue: 0 | 1, duration: number, onEnd?: () => void) => {
      animationRef.current?.stop()
      const animation = Animated.timing(progress, {
        toValue,
        duration,
        easing: toValue === 1 ? OPEN_EASING : CLOSE_EASING,
        useNativeDriver: true,
      })
      animationRef.current = animation
      animation.start(({ finished }) => {
        if (animationRef.current === animation) animationRef.current = null
        if (!finished) return
        dragProgressRef.current = toValue
        onEnd?.()
      })
    },
    [progress]
  )

  // 关闭动画结束并隐藏的统一收尾逻辑，供点击关闭、手势关闭与动画回弹共用
  const animateClose = useCallback(() => {
    animateTo(0, Math.round(animationDuration * CLOSE_DURATION_RATIO), () => {
      if (openStateRef.current) return
      hide()
      onCloseEndRef.current?.()
    })
  }, [animateTo, animationDuration, hide])

  const open = useCallback(() => {
    if (openStateRef.current) return
    show()
    setContentMounted(true)
    setOpenState(true)
    startOpening()
    animateTo(1, animationDuration)
  }, [animateTo, animationDuration, setOpenState, show, startOpening])

  const close = useCallback(() => {
    if (!visibleRef.current) return
    resetOpening()
    setOpenState(false)
    animateClose()
  }, [animateClose, resetOpening, setOpenState])

  const toggle = useCallback(() => {
    if (openStateRef.current) close()
    else open()
  }, [close, open])

  const isOpen = useCallback(() => openStateRef.current, [])

  const canStartOpen = useCallback(() => !visibleRef.current && !openStateRef.current, [])
  const canStartClose = useCallback(() => visibleRef.current && openStateRef.current, [])

  useEffect(() => {
    if (!visible) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!openStateRef.current) return false
      close()
      return true
    })
    return () => {
      subscription.remove()
    }
  }, [close, visible])

  useEffect(() => {
    return () => {
      animationRef.current?.stop()
      animationRef.current = null
    }
  }, [])

  useLayoutEffect(() => {
    if (prevSideRef.current === side) return
    prevSideRef.current = side
    animationRef.current?.stop()
    animationRef.current = null
    const wasActive = openStateRef.current || visibleRef.current
    setOpenState(false)
    resetOpening()
    dragProgressRef.current = 0
    dragStartProgressRef.current = 0
    hide()
    // 重置到关闭状态，确保切换方向后再次打开时动画方向正确、无残留位移
    progress.setValue(0)
    if (wasActive) onCloseEndRef.current?.()
  }, [hide, progress, resetOpening, setOpenState, side])

  const beginOpenDrag = useCallback(() => {
    animationRef.current?.stop()
    animationRef.current = null
    dragProgressRef.current = 0
    dragStartProgressRef.current = 0
    setContentMounted(true)
    // 进入拖动显示环节即视为开始打开，不必等待松手确认
    startOpening()
  }, [startOpening])

  const updateOpenDrag = useCallback(
    (dx: number) => {
      const nextProgress = clamp(getOpenProgress(side, dx, panelWidth), 0, 1)
      dragProgressRef.current = nextProgress
      progress.setValue(nextProgress)
    },
    [panelWidth, progress, side]
  )

  const endOpenDrag = useCallback(
    (openVelocity: number) => {
      const distance = dragProgressRef.current * panelWidth
      const shouldOpen = dragProgressRef.current > 0 && (distance >= triggerThreshold || openVelocity > OPEN_VELOCITY)
      if (shouldOpen) {
        show()
        setOpenState(true)
        startOpening()
        animateTo(1, animationDuration)
        return
      }
      resetOpening()
      animateClose()
    },
    [animateClose, animateTo, animationDuration, panelWidth, resetOpening, setOpenState, show, startOpening, triggerThreshold]
  )

  const beginCloseDrag = useCallback(() => {
    animationRef.current?.stop()
    animationRef.current = null
    const startProgress = openStateRef.current ? 1 : dragProgressRef.current
    dragStartProgressRef.current = startProgress
    dragProgressRef.current = startProgress
    progress.setValue(startProgress)
  }, [progress])

  const updateCloseDrag = useCallback(
    (dx: number) => {
      const nextProgress = clamp(getCloseProgress(side, dragStartProgressRef.current, dx, panelWidth), 0, 1)
      dragProgressRef.current = nextProgress
      progress.setValue(nextProgress)
    },
    [panelWidth, progress, side]
  )

  const endCloseDrag = useCallback(
    (closingVelocity: number) => {
      const remainingDistance = (1 - dragProgressRef.current) * panelWidth
      const shouldClose = dragProgressRef.current <= 0 || remainingDistance >= triggerThreshold || closingVelocity > OPEN_VELOCITY
      if (shouldClose) {
        resetOpening()
        setOpenState(false)
        animateClose()
        return
      }
      setOpenState(true)
      animateTo(1, animationDuration)
    },
    [animateClose, animateTo, animationDuration, panelWidth, resetOpening, setOpenState, triggerThreshold]
  )

  return {
    progress,
    visible,
    contentMounted,
    open,
    close,
    toggle,
    isOpen,
    canStartOpen,
    canStartClose,
    beginOpenDrag,
    updateOpenDrag,
    endOpenDrag,
    beginCloseDrag,
    updateCloseDrag,
    endCloseDrag,
  }
}
