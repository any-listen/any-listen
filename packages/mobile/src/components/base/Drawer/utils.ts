import type { PanResponderGestureState } from 'react-native'

import { HORIZONTAL_RATIO, SWIPE_START_DISTANCE } from './constants'
import type { DrawerSide } from './types'

export const clamp = (value: number, min: number, max: number) => (value < min ? min : value > max ? max : value)

export const isHorizontalGesture = (gestureState: PanResponderGestureState) => {
  const absDx = Math.abs(gestureState.dx)
  return absDx > SWIPE_START_DISTANCE && absDx > Math.abs(gestureState.dy) * HORIZONTAL_RATIO
}

export const getOpenProgress = (side: DrawerSide, dx: number, width: number) => {
  return side === 'left' ? dx / width : -dx / width
}

export const getCloseProgress = (side: DrawerSide, startProgress: number, dx: number, width: number) => {
  return startProgress + (side === 'left' ? dx : -dx) / width
}

export const getOpenVelocity = (side: DrawerSide, vx: number) => (side === 'left' ? vx : -vx)

export const getCloseVelocity = (side: DrawerSide, vx: number) => (side === 'left' ? -vx : vx)

export const isOpenDirection = (side: DrawerSide, dx: number) => (side === 'left' ? dx > 0 : dx < 0)

export const isCloseDirection = (side: DrawerSide, dx: number) => (side === 'left' ? dx < 0 : dx > 0)
