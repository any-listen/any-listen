import type { PanResponder } from 'react-native'

export const THUMB_SIZE = 10

export type ProgressPanHandlers = ReturnType<typeof PanResponder.create>['panHandlers']

export const clampUnit = (value: number) => Math.min(Math.max(value, 0), 1)
