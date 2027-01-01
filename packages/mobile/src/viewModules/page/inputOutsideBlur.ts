import { useEffect, type RefObject } from 'react'
import type { GestureResponderEvent } from 'react-native'

import { blurFocusedInputsOutside, registerFocusedInput, unregisterFocusedInput } from './store/commit'
import { pageEvent } from './store/event'

export interface InputRect {
  x: number
  y: number
  width: number
  height: number
}

type RectMeasure = (callback: (x: number, y: number, width: number, height: number) => void) => void

interface OutsideBlurTarget {
  /** 使输入框失焦 */
  blur: () => void
  /** 输入框在窗口中的位置，命中区域默认为输入框自身 */
  measureInWindow?: RectMeasure
}

interface MeasurableHost {
  measureInWindow: RectMeasure
}

const isPointInRect = (rect: InputRect, pageX: number, pageY: number) =>
  rect.x <= pageX && pageX <= rect.x + rect.width && rect.y <= pageY && pageY <= rect.y + rect.height

/**
 * 供页面根视图 onStartShouldSetResponderCapture 使用：
 * 触摸开始时通过页面事件通知聚焦中的输入框，由输入框自行判断点击是否在外部
 */
export const handleFocusedInputOutsidePress = (event: GestureResponderEvent) => {
  const { pageX, pageY } = event.nativeEvent
  blurFocusedInputsOutside(pageX, pageY)
  return false
}

export interface UseInputOutsideBlurOptions {
  /** 输入框是否处于聚焦状态 */
  focused: boolean
  /** 是否允许点击外部失焦，默认允许 */
  enabled?: boolean
  /**
   * 命中区域对应的视图引用，默认使用输入框自身。
   * 命中区域包含输入框以外的内容时传入，如搜索框的命中区域含下拉列表
   */
  hitTestRef?: RefObject<MeasurableHost | null>
}

/** 输入框（或包含输入框的复合组件）聚焦时登记，点击命中区域外部时失焦 */
export const useInputOutsideBlur = (
  inputRef: RefObject<OutsideBlurTarget | null>,
  { focused, enabled = true, hitTestRef }: UseInputOutsideBlurOptions
) => {
  useEffect(() => {
    if (!enabled || !focused) return
    registerFocusedInput()
    // 每次触摸都重新测量命中区域，避免页面滚动、键盘弹出等布局变化导致位置判断失效
    const unsubscribe = pageEvent.on('inputOutsidePress', (pageX, pageY) => {
      const target = inputRef.current
      if (!target) return
      const host: OutsideBlurTarget | MeasurableHost | null = hitTestRef ? hitTestRef.current : target
      if (!host?.measureInWindow) return
      host.measureInWindow((x, y, width, height) => {
        if (isPointInRect({ x, y, width, height }, pageX, pageY)) return
        target.blur()
      })
    })
    return () => {
      unsubscribe()
      unregisterFocusedInput()
    }
  }, [enabled, focused, inputRef, hitTestRef])
}
