import { useCallback, useEffect, useRef, useState } from 'react'
import { Animated, Easing } from 'react-native'

const FOCUS_ANIMATION_DURATION = 400
// 对应 Svelte 的 box-shadow 0.4s ease
const FOCUS_ANIMATION_EASING = Easing.bezier(0.25, 0.1, 0.25, 1)

/**
 * 搜索框聚焦/下拉展开状态与焦点动画：
 * - 单一 Animated.Value 驱动背景与阴影过渡
 * - 聚焦时展开，失焦/提交/选择候选项时收起
 * - 输入框保持聚焦时列表更新后自动重新展开
 * - 卸载时停止动画并通知失活
 */
export const useSearchInputFocus = (list: readonly unknown[], onActiveChange?: (active: boolean) => void) => {
  const [visible, setVisible] = useState(false)
  const [focusAnim] = useState(() => new Animated.Value(0))
  const isFocusRef = useRef(false)
  const visibleRef = useRef(false)
  const onActiveChangeRef = useRef(onActiveChange)

  useEffect(() => {
    onActiveChangeRef.current = onActiveChange
  }, [onActiveChange])

  const animateFocus = useCallback(
    (active: boolean) => {
      Animated.timing(focusAnim, {
        toValue: active ? 1 : 0,
        duration: FOCUS_ANIMATION_DURATION,
        easing: FOCUS_ANIMATION_EASING,
        useNativeDriver: true,
      }).start()
    },
    [focusAnim]
  )

  const showList = useCallback(() => {
    if (visibleRef.current) return
    visibleRef.current = true
    setVisible(true)
    animateFocus(true)
    onActiveChangeRef.current?.(true)
  }, [animateFocus])

  const hideList = useCallback(() => {
    visibleRef.current = false
    setVisible(false)
    animateFocus(false)
    onActiveChangeRef.current?.(false)
  }, [animateFocus])

  useEffect(() => {
    return () => {
      isFocusRef.current = false
      visibleRef.current = false
      focusAnim.stopAnimation()
      onActiveChangeRef.current?.(false)
    }
  }, [focusAnim])

  // 仅在候选列表更新时按聚焦状态重新展开；
  // 提交/选择候选项收起列表（visible 变化）不应触发自动重开
  useEffect(() => {
    if (!isFocusRef.current || !list.length) return
    showList()
  }, [list, showList])

  const handleFocusChange = useCallback(
    (focused: boolean) => {
      isFocusRef.current = focused
      if (focused) showList()
      else hideList()
    },
    [showList, hideList]
  )

  return {
    visible,
    focusAnim,
    hideList,
    handleFocusChange,
  }
}
