import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Dimensions, Keyboard, Platform, type ViewInstance } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useWindowSize } from '@/app/hooks'

const LIST_MAX_HEIGHT_RATIO = 0.6
/** 键盘弹出时下拉列表保留的最小高度 */
const LIST_MIN_HEIGHT = 120
/** 下拉列表底部与键盘顶部之间保留的间距 */
const KEYBOARD_GAP = 8

/**
 * 计算下拉列表的最大高度：
 * 默认按窗口高度比例限制；键盘弹出时收缩到键盘顶部以上的可用空间，
 * 但不会低于最小高度（可用空间不足时宁可略微被键盘遮挡，也保留可操作区域）。
 */
export const useSearchInputMaxHeight = () => {
  const windowSize = useWindowSize()
  const insets = useSafeAreaInsets()
  const rootRef = useRef<ViewInstance>(null)
  // 下拉列表顶部（搜索框底部）在窗口中的位置
  const [listTop, setListTop] = useState(0)
  const [keyboardHeight, setKeyboardHeight] = useState(0)

  const measureListTop = useCallback(() => {
    rootRef.current?.measureInWindow((_x, y, _width, height) => {
      const nextTop = Math.round(y + height)
      setListTop((prev) => (prev === nextTop ? prev : nextTop))
    })
  }, [])

  // 挂载时的测量可能处于非最终位置（如 Header 的进入动画、安全区尚未测量完成），
  // 因此键盘弹出、窗口尺寸或安全区变化时都重新测量列表顶部位置
  const handleRootLayout = measureListTop

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow'
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide'
    const showSubscription = Keyboard.addListener(showEvent, (event) => {
      measureListTop()
      setKeyboardHeight(event.endCoordinates.height)
    })
    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0)
    })
    return () => {
      showSubscription.remove()
      hideSubscription.remove()
    }
  }, [measureListTop])

  useEffect(() => {
    measureListTop()
  }, [measureListTop, windowSize, insets.top, insets.bottom])

  const maxHeight = useMemo(() => {
    const windowHeight = windowSize.height > 0 ? windowSize.height : Math.round(Dimensions.get('window').height)
    const baseMaxHeight = Math.floor(windowHeight * LIST_MAX_HEIGHT_RATIO)
    if (!keyboardHeight) return baseMaxHeight
    const availableHeight = windowHeight - keyboardHeight - insets.bottom - listTop - KEYBOARD_GAP
    return Math.round(Math.max(LIST_MIN_HEIGHT, Math.min(baseMaxHeight, availableHeight)))
  }, [insets.bottom, keyboardHeight, listTop, windowSize.height])

  return { rootRef, handleRootLayout, maxHeight }
}
