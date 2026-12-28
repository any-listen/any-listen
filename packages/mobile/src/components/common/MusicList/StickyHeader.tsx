import { memo, useMemo, type ComponentProps } from 'react'
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'
import { PADDING_HORIZONTAL } from '@/shared/constants'
import { useColors } from '@/viewModules/theme/reactive'

import { STICKY_HEADER_FADE_OFFSET } from './shared'

interface StickyHeaderProps {
  title: string
  scrollY: Animated.Value
  collapseStart: number
  topOffset?: number
  interactive?: boolean
}

const StickyHeader = memo(({ title, scrollY, collapseStart, topOffset = 0, interactive = false }: StickyHeaderProps) => {
  const styles = useStyles()
  const colors = useColors()
  const height = styles.bar.height
  const fadeStart = Math.max(collapseStart - STICKY_HEADER_FADE_OFFSET, 0)
  const fadeEnd = Math.max(collapseStart, 1)

  const animationStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(() => {
    const opacity = scrollY.interpolate({
      inputRange: [fadeStart, fadeEnd],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    })
    const translateY = scrollY.interpolate({
      inputRange: [fadeStart, fadeEnd],
      outputRange: [-Math.min(height * 0.4, 12), 0],
      extrapolate: 'clamp',
    })
    return {
      opacity,
      transform: [{ translateY }],
    }
  }, [scrollY, fadeStart, fadeEnd, height])

  const offsetStyle = useMemo<StyleProp<ViewStyle>>(() => (topOffset > 0 ? { top: topOffset } : undefined), [topOffset])

  const bgStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.bg,
      {
        // 与悬浮 Header 保持一致的毛玻璃背景效果
        backgroundColor: colors['--color-floating-background'],
        borderBottomColor: colors['--color-primary-dark-200-alpha-900'],
        opacity: 0.96,
        // 阴影向下偏移与模糊半径相同，避免顶部出现阴影
        boxShadow: [
          {
            offsetX: 0,
            offsetY: 1,
            blurRadius: 1,
            spreadDistance: 0,
            color: colors['--color-box-shadow-2'],
          },
        ],
      },
    ],
    [styles, colors]
  )

  return (
    <Animated.View style={[styles.bar, offsetStyle, animationStyle]} pointerEvents={interactive ? 'auto' : 'none'}>
      <View pointerEvents="none" style={bgStyle} />
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
    </Animated.View>
  )
})

StickyHeader.displayName = 'StickyHeader'

export default StickyHeader

const useStyles = createStyleHook({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 48,
    justifyContent: 'center',
    paddingHorizontal: PADDING_HORIZONTAL,
    zIndex: 2,
  },
  bg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderBottomWidth: 0.2,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
})

export const useStickyHeaderHeight = () => {
  const styles = useStyles()
  return styles.bar.height
}
