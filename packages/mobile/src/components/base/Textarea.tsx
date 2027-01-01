import { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import {
  TextInput,
  type BlurEvent,
  type FocusEvent,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type TextStyle,
} from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useInputOutsideBlur } from '@/viewModules/page/inputOutsideBlur'
import { useColors, useFontFamily } from '@/viewModules/theme/reactive'

export interface TextareaProps extends Omit<TextInputProps, 'style' | 'value' | 'editable' | 'autoFocus'> {
  id?: string
  min?: boolean
  placeholder?: string
  disabled?: boolean
  value?: string
  trim?: boolean
  autofocus?: boolean
  /** 点击输入框外部时是否自动失焦，默认 true */
  blurOnOutsidePress?: boolean
  style?: StyleProp<TextStyle>
  onchange?: (val: string) => void
  /** 输入内容变化时立即回调，对应 Svelte 的 bind:value */
  onChangeText?: (val: string) => void
  onblur?: (event: BlurEvent) => void
}

export interface TextareaType {
  focus: () => void
}

const Textarea = memo(
  forwardRef<TextareaType, TextareaProps>(
    (
      {
        id,
        min = false,
        placeholder,
        disabled = false,
        value,
        trim = false,
        autofocus = false,
        blurOnOutsidePress = true,
        style,
        onchange,
        onChangeText: onChangeTextProp,
        onblur,
        onBlur: onBlurProp,
        onFocus: onFocusProp,
        placeholderTextColor,
        ...props
      },
      ref
    ) => {
      const styles = useStyles()
      const colors = useColors()
      const fontFamily = useFontFamily()
      const inputRef = useRef<TextInputInstance>(null)
      const initialValue = value ?? ''
      const [innerValue, setInnerValue] = useState(initialValue)
      const innerValueRef = useRef(initialValue)
      const [focused, setFocused] = useState(false)

      // 同步外部 value，兼容 Svelte 单向 value 绑定
      useEffect(() => {
        const nextValue = value ?? ''
        if (nextValue === innerValueRef.current) return
        innerValueRef.current = nextValue
        setInnerValue(nextValue)
      }, [value])

      useImperativeHandle(
        ref,
        () => ({
          focus() {
            inputRef.current?.focus()
          },
        }),
        []
      )

      useEffect(() => {
        if (!autofocus) return
        const timer = setTimeout(() => {
          inputRef.current?.focus()
        }, 100)
        return () => {
          clearTimeout(timer)
        }
      }, [autofocus])

      useInputOutsideBlur(inputRef, { focused, enabled: blurOnOutsidePress })

      const handleChangeText = useCallback(
        (text: string) => {
          const newValue = trim ? text.trim() : text
          innerValueRef.current = newValue
          setInnerValue(newValue)
          onChangeTextProp?.(newValue)
        },
        [trim, onChangeTextProp]
      )

      const handleFocus = useCallback(
        (event: FocusEvent) => {
          setFocused(true)
          onFocusProp?.(event)
        },
        [onFocusProp]
      )

      const handleBlur = useCallback(
        (event: BlurEvent) => {
          setFocused(false)
          onchange?.(innerValueRef.current.trim())
          onblur?.(event)
          onBlurProp?.(event)
        },
        [onchange, onblur, onBlurProp]
      )

      const baseStyle = useMemo<StyleProp<TextStyle>>(() => [styles.textarea, min ? styles.min : null], [styles, min])

      const inputStyle = useMemo<StyleProp<TextStyle>>(
        () => [
          baseStyle,
          {
            color: colors['--color-font'],
            backgroundColor: focused ? colors['--color-primary-background-hover'] : colors['--color-primary-background'],
            opacity: disabled ? 0.4 : 1,
            fontFamily,
          },
          style,
        ],
        [baseStyle, colors, focused, disabled, fontFamily, style]
      )

      return (
        <TextInput
          ref={inputRef}
          nativeID={id}
          style={inputStyle}
          value={innerValue}
          editable={!disabled}
          multiline
          textAlignVertical="top"
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor ?? colors['--color-font-label']}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
      )
    }
  )
)

Textarea.displayName = 'Textarea'

export default Textarea

const useStyles = createStyleHook({
  textarea: {
    minWidth: 130,
    maxWidth: '100%',
    height: 90,
    paddingVertical: 7,
    paddingHorizontal: 8,
    fontSize: 14,
    borderRadius: 3,
  },
  min: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    fontSize: 12,
  },
})
