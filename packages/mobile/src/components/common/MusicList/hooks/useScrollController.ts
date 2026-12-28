import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ForwardedRef } from 'react'
import { Animated, type FlatList, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native'

import type { MusicListHandle } from '../type'

interface ScrollTrackingConfig {
  enableStickyHeader: boolean
  stickyActivateOffset: number
  stickyFullVisibleOffset: number
  onscroll?: (pos: number) => void
  onStickyHeaderPercent?: (percent: number) => void
}

interface UseScrollControllerOptions extends ScrollTrackingConfig {
  ref: ForwardedRef<MusicListHandle>
  listLength: number
  itemHeight: number
  effectiveHeaderHeight: number
  floatingPaddingTop: number
  stickyHeight: number
}

export const useScrollController = ({
  ref,
  listLength,
  itemHeight,
  effectiveHeaderHeight,
  floatingPaddingTop,
  stickyHeight,
  enableStickyHeader,
  stickyActivateOffset,
  stickyFullVisibleOffset,
  onscroll,
  onStickyHeaderPercent,
}: UseScrollControllerOptions) => {
  const listRef = useRef<FlatList<AnyListen.Music.MusicInfo>>(null)
  const [scrollY] = useState(() => new Animated.Value(0))
  const scrollPositionRef = useRef(0)
  const stickyActiveRef = useRef(false)
  const stickyPercentRef = useRef(0)
  const [stickyActive, setStickyActive] = useState(false)

  // 滚动监听只创建一次，通过 ref 读取最新配置，避免滚动过程中重建事件与 FlatList 属性
  const scrollConfigRef = useRef<ScrollTrackingConfig>({
    enableStickyHeader,
    stickyActivateOffset,
    stickyFullVisibleOffset,
    onscroll,
    onStickyHeaderPercent,
  })
  useEffect(() => {
    scrollConfigRef.current = {
      enableStickyHeader,
      stickyActivateOffset,
      stickyFullVisibleOffset,
      onscroll,
      onStickyHeaderPercent,
    }
  }, [enableStickyHeader, stickyActivateOffset, stickyFullVisibleOffset, onscroll, onStickyHeaderPercent])

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = event.nativeEvent.contentOffset.y
    scrollPositionRef.current = y
    const config = scrollConfigRef.current
    const active = config.enableStickyHeader && y >= config.stickyActivateOffset
    if (stickyActiveRef.current !== active) {
      stickyActiveRef.current = active
      setStickyActive(active)
    }
    // 与粘性头部的淡入区间保持一致：头部淡入过程中阴影逐步淡出
    const stickyProgress = config.enableStickyHeader
      ? Math.min(
          Math.max((y - config.stickyActivateOffset) / (config.stickyFullVisibleOffset - config.stickyActivateOffset), 0),
          1
        )
      : 0
    const nextStickyPercent = Math.round(stickyProgress * 100)
    if (stickyPercentRef.current !== nextStickyPercent) {
      stickyPercentRef.current = nextStickyPercent
      config.onStickyHeaderPercent?.(nextStickyPercent)
    }
    config.onscroll?.(y)
  }, [])

  const onScroll = useMemo(
    () =>
      // Animated.event 仅保存 listener，滚动事件触发时才读取 ref，不会在渲染期执行
      // eslint-disable-next-line react-hooks/refs
      Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: true,
        listener: handleScroll,
      }),
    [scrollY, handleScroll]
  )

  useEffect(() => {
    if (enableStickyHeader) return
    if (stickyPercentRef.current !== 0) {
      stickyPercentRef.current = 0
      onStickyHeaderPercent?.(0)
    }
  }, [enableStickyHeader, onStickyHeaderPercent])

  useImperativeHandle(
    ref,
    () => ({
      setScrollPosition(position, animate = false) {
        const offset = Math.max(position, 0)
        scrollPositionRef.current = offset
        listRef.current?.scrollToOffset({ offset, animated: animate })
      },
      setScrollIndex(index, animate = false) {
        if (index < 0 || index >= listLength) return
        const offset = Math.max(
          effectiveHeaderHeight + index * itemHeight - floatingPaddingTop - (enableStickyHeader ? stickyHeight + 4 : 0),
          0
        )
        scrollPositionRef.current = offset
        listRef.current?.scrollToOffset({ offset, animated: animate })
      },
      getScrollPosition() {
        return scrollPositionRef.current
      },
    }),
    [listLength, effectiveHeaderHeight, floatingPaddingTop, itemHeight, enableStickyHeader, stickyHeight]
  )

  return {
    listRef,
    scrollY,
    onScroll,
    // 偏移量为 0 时保持与滚动回调一致的交互状态，避免首帧前读取滚动位置
    stickyInteractive: enableStickyHeader && (stickyActive || stickyActivateOffset === 0),
  }
}
