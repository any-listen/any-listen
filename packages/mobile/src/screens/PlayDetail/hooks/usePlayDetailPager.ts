import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, type FlatList, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native'

import { useWindowSize } from '@/app/hooks'

export type PageIndex = 0 | 1

const PAGE_ITEMS: readonly PageIndex[] = [0, 1]
const PAGE_COUNT = PAGE_ITEMS.length

export const usePlayDetailPager = (headerBarHeight: number) => {
  const windowSize = useWindowSize()
  const [pageIndex, setPageIndex] = useState<PageIndex>(0)
  const [pagerSize, setPagerSize] = useState({ width: windowSize.width, height: 0 })
  const pageRef = useRef<PageIndex>(0)
  const pagerRef = useRef<FlatList<PageIndex>>(null)
  const lastWidthRef = useRef(windowSize.width)
  const [scrollX] = useState(() => new Animated.Value(0))

  const pagerWidth = pagerSize.width || windowSize.width
  const pagerHeight = pagerSize.height || Math.max(0, windowSize.height - headerBarHeight)
  const pagerReady = pagerSize.width > 0 && pagerSize.height > 0

  const handlePageLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    setPagerSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
  }, [])

  const handlePageSelect = useCallback((index: PageIndex) => {
    if (pageRef.current === index) return
    pageRef.current = index
    setPageIndex(index)
  }, [])

  // 滑动结束/动量结束时同步页码，避免滚动过程中每帧回调 JS
  const syncPageFromOffset = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (pagerWidth <= 0) return
      const page = Math.round(event.nativeEvent.contentOffset.x / pagerWidth)
      const nextPage = Math.min(Math.max(page, 0), PAGE_COUNT - 1) as PageIndex
      handlePageSelect(nextPage)
    },
    [handlePageSelect, pagerWidth]
  )

  const handleAnimatedScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
        useNativeDriver: true,
      }),
    [scrollX]
  )

  const handlePagePress = useCallback(
    (index: number) => {
      const target = Math.min(Math.max(index, 0), PAGE_COUNT - 1) as PageIndex
      handlePageSelect(target)
      pagerRef.current?.scrollToIndex({ index: target, animated: true })
    },
    [handlePageSelect]
  )

  useEffect(() => {
    if (lastWidthRef.current === pagerWidth) return
    lastWidthRef.current = pagerWidth
    scrollX.setValue(pageRef.current * pagerWidth)
    const frame = requestAnimationFrame(() => {
      pagerRef.current?.scrollToIndex({ index: pageRef.current, animated: false })
    })
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [pagerWidth, scrollX])

  const data = useMemo(() => [...PAGE_ITEMS], [])

  const getItemLayout = useCallback(
    (_data: ArrayLike<PageIndex> | null | undefined, index: number) => ({
      length: pagerWidth,
      offset: pagerWidth * index,
      index,
    }),
    [pagerWidth]
  )

  return {
    pageIndex,
    pagerReady,
    pagerWidth,
    pagerHeight,
    pagerRef,
    scrollX,
    data,
    getItemLayout,
    handlePageLayout,
    handlePagePress,
    handleAnimatedScroll,
    syncPageFromOffset,
  }
}
