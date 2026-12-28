import { useMemo } from 'react'
import { PanResponder, type GestureResponderEvent, type PanResponderGestureState } from 'react-native'

const VERTICAL_START_THRESHOLD = 8

interface UsePlaylistDrawerPanResponderOptions {
  onBegin: () => void
  onUpdate: (dy: number) => void
  onEnd: (dy: number, vy: number) => void
}

export const usePlaylistDrawerPanResponder = ({ onBegin, onUpdate, onEnd }: UsePlaylistDrawerPanResponderOptions) => {
  const panResponder = useMemo(() => {
    const shouldSetPanResponder = (_: GestureResponderEvent, gestureState: PanResponderGestureState) => {
      const absDy = Math.abs(gestureState.dy)
      return absDy > VERTICAL_START_THRESHOLD && absDy > Math.abs(gestureState.dx)
    }

    return PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponderCapture: shouldSetPanResponder,
      onPanResponderGrant: onBegin,
      onPanResponderMove: (_, gestureState) => {
        onUpdate(gestureState.dy)
      },
      onPanResponderRelease: (_, gestureState) => {
        onEnd(gestureState.dy, gestureState.vy)
      },
      onPanResponderTerminate: (_, gestureState) => {
        onEnd(gestureState.dy, 0)
      },
      onPanResponderTerminationRequest: () => false,
    })
  }, [onBegin, onEnd, onUpdate])

  return panResponder.panHandlers
}
