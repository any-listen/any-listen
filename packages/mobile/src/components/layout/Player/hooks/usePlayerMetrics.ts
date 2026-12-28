import { useMemo } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { createStyleHook, useWindowSize } from '@/app/hooks'
import { PADDING_VERTICAL, PLAYER_HEIGHT, PLAYER_MARGIN } from '@/shared/constants'

const HIDE_EXTRA_OFFSET = 8
const DRAWER_HEIGHT_RATIO = 0.7
const FALLBACK_SCREEN_HEIGHT = 667
const PLAYLIST_TOP_OFFSET = 1

const useMetricsStyle = createStyleHook({
  bar: {
    height: PLAYER_HEIGHT,
    bottom: PLAYER_MARGIN,
  },
})

export const usePlayerMetrics = () => {
  const styles = useMetricsStyle()
  const insets = useSafeAreaInsets()
  const windowSize = useWindowSize()
  const windowHeight = windowSize.height
  const insetBottom = insets.bottom

  return useMemo(() => {
    const screenHeight = windowHeight || FALLBACK_SCREEN_HEIGHT
    const drawerHeight = Math.round(screenHeight * DRAWER_HEIGHT_RATIO)
    const barHeight = styles.bar.height
    const bottomOffset = styles.bar.bottom + insetBottom
    const playlistHeight = Math.max(0, drawerHeight - barHeight)
    const drawerTravelDistance = Math.max(0, playlistHeight - bottomOffset)
    const playlistDrawerHeight = Math.max(0, drawerHeight - PLAYLIST_TOP_OFFSET)
    const listPaddingTop = Math.max(0, barHeight - PLAYLIST_TOP_OFFSET)
    const listPaddingBottom = insetBottom + PADDING_VERTICAL
    const hideOffset = barHeight + bottomOffset + HIDE_EXTRA_OFFSET

    return {
      drawerHeight,
      barHeight,
      bottomOffset,
      drawerTravelDistance,
      playlistDrawerHeight,
      listPaddingTop,
      listPaddingBottom,
      hideOffset,
    }
  }, [windowHeight, insetBottom, styles])
}
