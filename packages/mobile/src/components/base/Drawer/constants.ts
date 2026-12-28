/* eslint-disable @typescript-eslint/unbound-method */
import { Easing } from 'react-native'

export const DEFAULT_WIDTH_RATIO = 0.8
export const DEFAULT_MAX_WIDTH = 340
export const FALLBACK_SCREEN_WIDTH = 375
export const DEFAULT_TRIGGER_THRESHOLD = 56
export const DEFAULT_SWIPE_AREA_RATIO = 0.5
export const DEFAULT_ANIMATION_DURATION = 240
export const DEFAULT_BACKDROP_OPACITY = 0.45
export const CLOSE_DURATION_RATIO = 0.8
export const OPEN_VELOCITY = 0.35
export const SWIPE_START_DISTANCE = 4
export const HORIZONTAL_RATIO = 1

export const OPEN_EASING = Easing.out(Easing.cubic)
export const CLOSE_EASING = Easing.in(Easing.cubic)
