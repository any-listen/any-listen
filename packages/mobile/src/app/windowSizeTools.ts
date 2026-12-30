import { Dimensions, StatusBar } from 'react-native'

import { getWindowSize as getWindowSizeRaw, onWindowSizeChange } from '@/shared/nativeModules/app'
// import { log } from './log'

export interface WindowSize {
  width: number
  height: number
  /** 完整窗口宽度，包含系统栏区域 */
  rawWidth: number
  /** 完整窗口高度，包含系统栏区域 */
  rawHeight: number
}

export type SizeHandler = (size: WindowSize) => void
export const getWindowSize = (): WindowSize => {
  const size = getWindowSizeRaw()
  const scale = size.scale || 1
  return {
    width: size.width / scale,
    height: size.height / scale,
    rawWidth: size.rawWidth / scale,
    rawHeight: size.rawHeight / scale,
  }
}

export const windowSizeTools = {
  size: {
    width: 0,
    height: 0,
    rawWidth: 0,
    rawHeight: 0,
  },
  listeners: [] as SizeHandler[],
  getSize() {
    return this.size
  },
  onSizeChanged(handler: SizeHandler) {
    this.listeners.push(handler)

    return () => {
      this.listeners.splice(this.listeners.indexOf(handler), 1)
    }
  },
  updateSize() {
    const size = getWindowSize()
    if (size.width) {
      this.size = size
    } else {
      const window = Dimensions.get('window')
      // log.info('Dimensions window size', window)
      const width = Math.round(window.width)
      const height = Math.round(window.height) + (StatusBar.currentHeight ?? 0)
      this.size = { width, height, rawWidth: width, rawHeight: height }
    }
  },
  init() {
    // Dimensions.addEventListener('change', () => {
    //   void getWindowSize().then((size) => {
    //     if (!size.width) return
    //     const scale = Dimensions.get('screen').scale
    //     size.width = Math.round(size.width / scale)
    //     size.height = Math.round(size.height / scale) + (StatusBar.currentHeight ?? 0)
    //     this.size = size
    //     for (const handler of this.listeners) handler(size)
    //   })
    // })
    onWindowSizeChange((newSize) => {
      const size = getWindowSize()
      this.size = size
      for (const handler of this.listeners) handler(size)
    })
    this.updateSize()
    // console.log('init windowSizeTools')
    return this.size
  },
  setWindowSize(width: number, height: number) {
    const nextWidth = Math.round(width)
    const nextHeight = Math.round(height)
    this.size = { width: nextWidth, height: nextHeight, rawWidth: nextWidth, rawHeight: nextHeight }
    for (const handler of this.listeners) handler(this.size)
  },
}
