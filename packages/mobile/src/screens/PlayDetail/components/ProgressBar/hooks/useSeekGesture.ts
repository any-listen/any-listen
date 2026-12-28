import { useCallback, useMemo, useState } from 'react'
import { PanResponder, type LayoutChangeEvent } from 'react-native'

import { seekTo } from '@/viewModules/player/actions'

import { clampUnit } from '../shared'

export const useSeekGesture = (duration: number) => {
  const [dragging, setDragging] = useState(false)
  const [dragRatio, setDragRatio] = useState(0)
  const [trackWidth, setTrackWidth] = useState(0)

  const calcRatio = useCallback(
    (locationX: number) => {
      if (trackWidth <= 0) return 0
      return clampUnit(locationX / trackWidth)
    },
    [trackWidth]
  )

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width
    setTrackWidth((prev) => (prev === width ? prev : width))
  }, [])

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) => {
          setDragging(true)
          setDragRatio(calcRatio(event.nativeEvent.locationX))
        },
        onPanResponderMove: (event) => {
          const ratio = calcRatio(event.nativeEvent.locationX)
          setDragRatio((prev) => (prev === ratio ? prev : ratio))
        },
        onPanResponderRelease: (event) => {
          const ratio = calcRatio(event.nativeEvent.locationX)
          setDragging(false)
          if (duration > 0) seekTo(ratio * duration)
        },
        onPanResponderTerminate: () => {
          setDragging(false)
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [calcRatio, duration]
  )

  return {
    dragging,
    dragRatio,
    handleLayout,
    panHandlers: panResponder.panHandlers,
  }
}
