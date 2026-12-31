import { memo, useMemo, type ComponentProps } from 'react'
import {
  Text as RNText,
  type TextProps as _TextProps,
  Animated,
  type ColorValue,
  type StyleProp,
  type TextStyle,
} from 'react-native'

import { useFontSize } from '@/app/hooks'
import { useAnimateColor } from '@/shared/hooks/useAnimateColor'
import { DEFAULT_DURATION, useAnimateNumber } from '@/shared/hooks/useAnimateNumber'
import { useColors, useFontFamily, useTextShadow } from '@/viewModules/theme/reactive'
import { InitState } from '@/viewModules/theme/store/state'

type ThemeColorKey = keyof InitState['currentTheme']['colors']

export interface TextProps extends _TextProps {
  /**
   * 字体大小
   */
  size?: number
  /**
   * 字体颜色
   */
  color?: ColorValue
  /**
   * 主题颜色 key
   */
  colorKey?: ThemeColorKey
}

const useBaseTextStyle = (
  size: number,
  color: ColorValue | undefined,
  colorKey: ThemeColorKey | undefined,
  textShadow: boolean,
  colors: ReturnType<typeof useColors>
): TextStyle => {
  const fontSize = useFontSize(size)
  const fontFamily = useFontFamily()
  return useMemo(() => {
    const baseStyle: TextStyle = {
      fontSize,
      fontFamily,
      color: color ?? (colorKey ? colors[colorKey] : colors['--color-font']),
    }
    if (!textShadow) return baseStyle
    return {
      ...baseStyle,
      textShadowColor: colors['--color-primary-dark-300-alpha-800'],
      textShadowOffset: { width: 0.2, height: 0.2 },
      textShadowRadius: 2,
    }
  }, [fontSize, fontFamily, color, colorKey, textShadow, colors])
}

const TextBase = ({ style, size = 15, color, colorKey, children, ...props }: TextProps) => {
  const colors = useColors()
  const textShadow = useTextShadow()
  const baseStyle = useBaseTextStyle(size, color, colorKey, !!textShadow, colors)
  const textStyle = useMemo<StyleProp<TextStyle>>(() => [baseStyle, style], [baseStyle, style])

  return (
    <RNText style={textStyle} {...props}>
      {children}
    </RNText>
  )
}

export default memo(TextBase)

export interface AnimatedTextProps extends _AnimatedTextProps {
  /**
   * 字体大小
   */
  size?: number
  /**
   * 字体颜色
   */
  color?: ColorValue
  /**
   * 主题颜色 key
   */
  colorKey?: ThemeColorKey
}

const AnimatedTextBase = ({ style, size = 15, color, colorKey, children, ...props }: AnimatedTextProps) => {
  const colors = useColors()
  const textShadow = useTextShadow()
  const baseStyle = useBaseTextStyle(size, color, colorKey, !!textShadow, colors)
  const textStyle = useMemo(() => [baseStyle, style] as _AnimatedTextProps['style'], [baseStyle, style])

  return (
    <Animated.Text style={textStyle} {...props}>
      {children}
    </Animated.Text>
  )
}

export const AnimatedText = memo(AnimatedTextBase)

type _AnimatedTextProps = ComponentProps<(typeof Animated)['Text']>
export interface AnimatedColorTextProps extends _AnimatedTextProps {
  /**
   * 字体大小
   */
  size?: number
  /**
   * 字体颜色
   */
  color?: string
  /**
   * 主题颜色 key
   */
  colorKey?: ThemeColorKey
  /**
   * 字体透明度
   */
  opacity?: number
}

const AnimatedColorTextBase = ({
  style,
  size = 15,
  opacity: _opacity,
  color: _color,
  colorKey,
  children,
  ...props
}: AnimatedColorTextProps) => {
  const colors = useColors()
  const textShadow = useTextShadow()
  const fontSize = useFontSize(size)
  const fontFamily = useFontFamily()

  const [color] = useAnimateColor(_color ?? (colorKey ? colors[colorKey]! : colors['--color-font']))
  const [opacity] = useAnimateNumber(_opacity ?? 1, DEFAULT_DURATION, false)

  const baseStyle = useMemo(() => {
    const base: TextStyle = {
      fontSize,
      fontFamily,
      color: color as unknown as ColorValue,
      opacity: opacity as unknown as number,
    }
    if (!textShadow) return base
    return {
      ...base,
      textShadowColor: colors['--color-primary-dark-300-alpha-800'],
      textShadowOffset: { width: 0.2, height: 0.2 },
      textShadowRadius: 2,
    }
  }, [fontSize, fontFamily, color, opacity, textShadow, colors])

  const textStyle = useMemo(() => [baseStyle, style] as _AnimatedTextProps['style'], [baseStyle, style])

  return (
    <Animated.Text style={textStyle} {...props}>
      {children}
    </Animated.Text>
  )
}

export const AnimatedColorText = memo(AnimatedColorTextBase)
