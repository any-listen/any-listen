import { Easing } from 'react-native'

export type NoviceGuideType = 'myList' | 'playerBar'

export const NOVICE_GUIDE_TYPES: NoviceGuideType[] = ['myList', 'playerBar']

const cubic = (value: number) => Easing.cubic(value)
const quad = (value: number) => Easing.quad(value)

export const easeOutCubic = Easing.out(cubic)
export const easeInCubic = Easing.in(cubic)
export const easeInOutQuad = Easing.inOut(quad)
export const easeOutQuad = Easing.out(quad)
export const easeLinear = (value: number) => Easing.linear(value)
