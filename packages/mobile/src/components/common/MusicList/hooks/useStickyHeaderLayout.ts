import { useCallback, useMemo, useState } from 'react'
import type { LayoutChangeEvent, StyleProp, ViewStyle } from 'react-native'

import { STICKY_HEADER_FADE_OFFSET } from '../shared'

interface UseStickyHeaderLayoutOptions {
  showHeader: boolean
  showStickyHeader: boolean
  floatingPaddingTop: number
  stickyHeight: number
}

export const useStickyHeaderLayout = ({
  showHeader,
  showStickyHeader,
  floatingPaddingTop,
  stickyHeight,
}: UseStickyHeaderLayoutOptions) => {
  const [headerHeight, setHeaderHeight] = useState(0)

  const handleHeaderLayout = useCallback((event: LayoutChangeEvent) => {
    const nextHeight = event.nativeEvent.layout.height
    setHeaderHeight((prev) => (Math.abs(prev - nextHeight) > 0.5 ? nextHeight : prev))
  }, [])

  const headerContainerStyle = useMemo<StyleProp<ViewStyle>>(() => ({ paddingTop: floatingPaddingTop }), [floatingPaddingTop])

  const effectiveHeaderHeight = showHeader || floatingPaddingTop > 0 ? headerHeight : 0
  const headerContentHeight = Math.max(effectiveHeaderHeight - floatingPaddingTop, 0)
  const collapseStart = Math.max(headerContentHeight - stickyHeight, 0)
  const stickyActivateOffset = Math.max(collapseStart - STICKY_HEADER_FADE_OFFSET, 0)
  const stickyFullVisibleOffset = Math.max(collapseStart, 1)
  const enableStickyHeader = showStickyHeader && showHeader && effectiveHeaderHeight > 0

  return {
    headerContainerStyle,
    handleHeaderLayout,
    effectiveHeaderHeight,
    collapseStart,
    stickyActivateOffset,
    stickyFullVisibleOffset,
    enableStickyHeader,
  }
}
