import { memo, useMemo } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { createStyleHook, useWindowSize } from '@/app/hooks'
import { usePlayerMetrics } from '@/components/layout/Player/hooks/usePlayerMetrics'
import { usePlaybarVisible } from '@/viewModules/page/reactive'
import { useHasPlayMusicInfo } from '@/viewModules/player/reactive'

import NotifyItem from './Item'
import { finishNotify, hideNotify, useNotifyItems } from './notify'

const Notify = memo(() => {
  const styles = useStyle()
  const items = useNotifyItems()
  const insets = useSafeAreaInsets()
  const windowSize = useWindowSize()
  const playbarVisible = usePlaybarVisible()
  const hasPlayMusicInfo = useHasPlayMusicInfo()
  const { bottomOffset, barHeight } = usePlayerMetrics()
  const showPlaybar = playbarVisible && hasPlayMusicInfo

  const maxHeight = useMemo(() => Math.max(0, Math.floor(windowSize.height * 0.7)), [windowSize.height])

  const bottom = useMemo(() => {
    const gap = styles.bottomGap.height
    return showPlaybar ? bottomOffset + barHeight + gap : insets.bottom + gap
  }, [showPlaybar, bottomOffset, barHeight, insets.bottom, styles.bottomGap.height])

  const rootStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.root, { bottom }], [styles.root, bottom])

  if (!items.length) return null

  return (
    <View pointerEvents="box-none" style={rootStyle}>
      {items.map((item) => (
        <NotifyItem key={item.id} item={item} maxHeight={maxHeight} onHide={hideNotify} onExited={finishNotify} />
      ))}
    </View>
  )
})

Notify.displayName = 'Notify'

export default Notify

const useStyle = createStyleHook({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 4,
    zIndex: 200,
    elevation: 200,
  },
  bottomGap: {
    height: 16,
  },
})
