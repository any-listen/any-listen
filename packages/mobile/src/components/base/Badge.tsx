import { memo, useMemo } from 'react'
import { type StyleProp, type TextStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useColors } from '@/viewModules/theme/reactive'

import Text from './Text'

export type BadgeType = 'primary' | 'secondary' | 'tertiary'

export interface BadgeProps {
  label: string
  type?: BadgeType
  opacity?: number
  style?: StyleProp<TextStyle>
}

const colorKeys = {
  primary: '--color-badge-primary',
  secondary: '--color-badge-secondary',
  tertiary: '--color-badge-tertiary',
} as const satisfies Record<BadgeType, keyof ReturnType<typeof useColors>>

const Badge = memo(({ label, type = 'primary', opacity = 1, style }: BadgeProps) => {
  const styles = useStyles()
  const colors = useColors()
  const color = colors[colorKeys[type]]

  const textStyle = useMemo<StyleProp<TextStyle>>(
    () => [
      styles.badge,
      {
        color,
        // Svelte 原实现只在 primary 类型上应用 opacity
        opacity: type === 'primary' ? opacity : 1,
      },
      style,
    ],
    [styles, color, type, opacity, style]
  )

  return (
    <Text style={textStyle} size={10} numberOfLines={1}>
      {label}
    </Text>
  )
})

Badge.displayName = 'Badge'

export default Badge

const useStyles = createStyleHook({
  badge: {
    // 原 Less: padding: 0.25em 0.4em; font-size: 0.7em; line-height: 1.2
    paddingVertical: 2.5,
    paddingHorizontal: 4,
    lineHeight: 12,
    textAlign: 'center',
  },
})
