import React from 'react'
import { SvgProps } from 'react-native-svg'

import { useIconSize } from '@/app/hooks'
import { useColors } from '@/viewModules/theme/reactive'
import { InitState } from '@/viewModules/theme/store/state'

export type SvgComponent = React.ComponentType<SvgProps>
interface IconProps {
  icon: SvgComponent
  size?: number
  rawSize?: number
  color?: string
  colorKey?: keyof InitState['currentTheme']['colors']
  style?: SvgProps['style']
}

const Icon = React.memo(({ icon: Component, size = 15, rawSize, color, colorKey, style }: IconProps) => {
  const colors = useColors()
  // const textShadow = useTextShadow()
  const iconSize = rawSize ?? useIconSize(size)
  // const newStyle = textShadow
  //   ? StyleSheet.compose(
  //       {
  //         shadowColor: colors['c-primary-dark-300-alpha-800'],
  //         shadowOffset: { width: 0.2, height: 0.2 },
  //         shadowRadius: 2,
  //       } satisfies SvgProps['style'],
  //       style
  //     )
  //   : style

  return (
    <Component
      width={iconSize}
      height={iconSize}
      color={color ?? (colorKey ? colors[colorKey] : colors['--color-font'])}
      style={style}
    />
  )
})

export default Icon
