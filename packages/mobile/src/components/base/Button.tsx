import { forwardRef, memo, useCallback, useImperativeHandle, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  TouchableOpacity,
  type GestureResponderEvent,
  type StyleProp,
  type TextStyle,
  type TouchableOpacityInstance,
  type TouchableOpacityProps,
  type ViewStyle,
} from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useColors } from '@/viewModules/theme/reactive'

import Icon, { SvgComponent } from './Icon'
import Text from './Text'

export const BUTTON_BORDER_RADIUS = 3

export interface BtnProps extends Omit<TouchableOpacityProps, 'children' | 'style'> {
  min?: boolean
  middle?: boolean
  outline?: boolean
  link?: boolean
  loading?: boolean
  icon?: SvgComponent
  style?: StyleProp<ViewStyle>
  textStyle?: StyleProp<TextStyle>
  children?: string | number
}

export interface BtnType {
  measure: (callback: (x: number, y: number, width: number, height: number, pageX: number, pageY: number) => void) => void
}

const Button = memo(
  forwardRef<BtnType, BtnProps>(function Button(
    {
      min = false,
      middle = false,
      outline = false,
      link = false,
      disabled = false,
      loading = false,
      icon,
      style,
      textStyle: propsTextStyle,
      children,
      accessibilityRole = 'button',
      onPress,
      ...props
    },
    ref
  ) {
    const styles = useStyles()
    const colors = useColors()
    const btnRef = useRef<TouchableOpacityInstance>(null)
    const [asyncLoading, setAsyncLoading] = useState(false)
    const isDisabled = disabled || loading || asyncLoading
    const hasIcon = icon != null

    useImperativeHandle(
      ref,
      () => ({
        measure(callback) {
          btnRef.current?.measure(callback)
        },
      }),
      []
    )

    const baseStyle = useMemo<StyleProp<ViewStyle>[]>(
      () => [
        styles.button,
        min ? styles.min : middle ? styles.middle : null,
        link ? styles.link : null,
        hasIcon ? styles.icontext : null,
      ],
      [styles, min, middle, link, hasIcon]
    )

    const textSizeStyle = min ? styles.textMin : middle ? styles.textMiddle : styles.textDefault
    const backgroundColor = link || outline ? 'transparent' : colors['--color-button-background']
    const textColor = colors['--color-button-font']

    const handlePress = useCallback(
      (event: GestureResponderEvent) => {
        if (!onPress) return
        const result = onPress(event)
        if (result instanceof Promise) {
          setAsyncLoading(true)
          void result.finally(() => {
            setAsyncLoading(false)
          })
        }
      },
      [onPress]
    )

    const textStyle = useMemo<StyleProp<TextStyle>>(
      () => [
        textSizeStyle,
        {
          color: textColor,
        },
        propsTextStyle,
      ],
      [textSizeStyle, textColor, propsTextStyle]
    )

    const buttonStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        baseStyle,
        {
          backgroundColor,
          opacity: isDisabled ? 0.4 : 1,
        },
        style,
      ],
      [baseStyle, backgroundColor, isDisabled, style]
    )

    return (
      <TouchableOpacity
        ref={btnRef}
        accessibilityRole={accessibilityRole}
        disabled={isDisabled}
        onPress={handlePress}
        style={buttonStyle}
        {...props}
      >
        {hasIcon ? <Icon icon={icon} color={textColor} rawSize={textSizeStyle.fontSize * 1.4} /> : null}
        {children != null ? <Text style={textStyle}>{children}</Text> : null}
      </TouchableOpacity>
    )
  })
)

Button.displayName = 'Button'

export default Button

const useStyles = createStyleHook({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  middle: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  min: {
    paddingVertical: 2.5,
    paddingHorizontal: 8,
  },
  link: {
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  icontext: {
    gap: 2,
  },
  textDefault: {
    fontSize: 14,
  },
  textMiddle: {
    fontSize: 13,
  },
  textMin: {
    fontSize: 12,
  },
})
