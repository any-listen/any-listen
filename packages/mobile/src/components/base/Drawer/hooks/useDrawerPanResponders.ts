import { useMemo } from 'react'
import { PanResponder, type PanResponderGestureState } from 'react-native'

import { DEFAULT_SWIPE_AREA_RATIO } from '../constants'
import type { DrawerSide } from '../types'
import { getCloseVelocity, getOpenVelocity, isCloseDirection, isHorizontalGesture, isOpenDirection } from '../utils'

interface UseDrawerPanRespondersOptions {
  side: DrawerSide
  screenWidth: number
  edgeSwipeWidth?: number
  edgeSwipeEnabled: boolean
  canStartOpen: () => boolean
  canStartClose: () => boolean
  beginOpenDrag: () => void
  updateOpenDrag: (dx: number) => void
  endOpenDrag: (openVelocity: number) => void
  beginCloseDrag: () => void
  updateCloseDrag: (dx: number) => void
  endCloseDrag: (closingVelocity: number) => void
}

export const useDrawerPanResponders = ({
  side,
  screenWidth,
  edgeSwipeWidth,
  edgeSwipeEnabled,
  canStartOpen,
  canStartClose,
  beginOpenDrag,
  updateOpenDrag,
  endOpenDrag,
  beginCloseDrag,
  updateCloseDrag,
  endCloseDrag,
}: UseDrawerPanRespondersOptions) => {
  const edgePanResponder = useMemo(() => {
    const shouldStartOpen = (gestureState: PanResponderGestureState) => {
      if (!edgeSwipeEnabled || !canStartOpen()) return false
      if (!isHorizontalGesture(gestureState)) return false
      if (!isOpenDirection(side, gestureState.dx)) return false
      // PanResponder 在 shouldSet 阶段尚未给 gestureState.x0 赋值，通过当前坐标与位移反推触摸起点
      const startX = gestureState.moveX - gestureState.dx
      const swipeAreaWidth = edgeSwipeWidth ?? screenWidth * DEFAULT_SWIPE_AREA_RATIO
      return side === 'left' ? startX <= swipeAreaWidth : startX >= screenWidth - swipeAreaWidth
    }

    return PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponderCapture: (_event, gestureState) => shouldStartOpen(gestureState),
      onPanResponderGrant: beginOpenDrag,
      onPanResponderMove: (_event, gestureState) => {
        updateOpenDrag(gestureState.dx)
      },
      onPanResponderRelease: (_event, gestureState) => {
        endOpenDrag(getOpenVelocity(side, gestureState.vx))
      },
      onPanResponderTerminate: () => {
        endOpenDrag(0)
      },
      onPanResponderTerminationRequest: () => false,
    })
  }, [beginOpenDrag, canStartOpen, edgeSwipeEnabled, edgeSwipeWidth, endOpenDrag, screenWidth, side, updateOpenDrag])

  const panelPanResponder = useMemo(() => {
    const shouldStartClose = (gestureState: PanResponderGestureState) => {
      if (!canStartClose()) return false
      if (!isHorizontalGesture(gestureState)) return false
      return isCloseDirection(side, gestureState.dx)
    }

    return PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponderCapture: (_event, gestureState) => shouldStartClose(gestureState),
      onPanResponderGrant: beginCloseDrag,
      onPanResponderMove: (_event, gestureState) => {
        updateCloseDrag(gestureState.dx)
      },
      onPanResponderRelease: (_event, gestureState) => {
        endCloseDrag(getCloseVelocity(side, gestureState.vx))
      },
      onPanResponderTerminate: () => {
        endCloseDrag(0)
      },
      onPanResponderTerminationRequest: () => false,
    })
  }, [beginCloseDrag, canStartClose, endCloseDrag, side, updateCloseDrag])

  return {
    edgePanHandlers: edgePanResponder.panHandlers,
    panelPanHandlers: panelPanResponder.panHandlers,
  }
}
