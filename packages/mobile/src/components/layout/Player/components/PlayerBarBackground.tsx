import { memo, useMemo } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useColors } from '@/viewModules/theme/reactive'

import { PLAYER_PANEL_RADIUS } from '../shared'

const PlayerBarBackground = memo(() => {
  const styles = useStyle()
  const colors = useColors()

  const bgStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.bg,
      {
        backgroundColor: colors['--color-floating-background'],
        borderColor: colors['--color-primary-dark-200-alpha-900'],
      },
    ],
    [styles.bg, colors]
  )

  return <View pointerEvents="none" style={bgStyle} />
})

PlayerBarBackground.displayName = 'PlayerBarBackground'

export default PlayerBarBackground

const useStyle = createStyleHook({
  bg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 0.2,
    // 参考 Svelte 播放栏 `.bg`：主背景层 + 0.8 透明度，模拟毛玻璃悬浮效果
    opacity: 0.96,
    ...PLAYER_PANEL_RADIUS,
  },
})
