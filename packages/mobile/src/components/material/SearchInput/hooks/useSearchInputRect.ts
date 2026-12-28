import { useCallback, useEffect, useRef } from 'react'
import type { ViewInstance } from 'react-native'

export interface SearchInputRect {
  x: number
  y: number
  width: number
  height: number
}

/**
 * 测量搜索框内容区域（含下拉列表）在窗口中的位置，
 * 供页面级“点击外部收起”判断命中区域使用。
 */
export const useSearchInputRect = (onContentRectChange?: (rect: SearchInputRect) => void) => {
  const contentRef = useRef<ViewInstance>(null)
  const onContentRectChangeRef = useRef(onContentRectChange)

  useEffect(() => {
    onContentRectChangeRef.current = onContentRectChange
  }, [onContentRectChange])

  const measureContentRect = useCallback(() => {
    contentRef.current?.measureInWindow((x, y, width, height) => {
      onContentRectChangeRef.current?.({ x, y, width, height })
    })
  }, [])

  const handleContentLayout = measureContentRect

  return { contentRef, handleContentLayout, measureContentRect }
}
