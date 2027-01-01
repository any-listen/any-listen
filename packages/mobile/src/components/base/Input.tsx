import { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import {
  TextInput,
  type BlurEvent,
  type FocusEvent,
  type StyleProp,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextInputProps,
  type TextInputSubmitEditingEvent,
  type TextStyle,
} from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useInputOutsideBlur } from '@/viewModules/page/inputOutsideBlur'
import { useColors, useFontFamily } from '@/viewModules/theme/reactive'

export type InputValueType = 'text' | 'password' | 'number' | 'email' | 'tel' | 'url' | 'search'

export interface InputProps extends Omit<TextInputProps, 'style' | 'value' | 'editable' | 'secureTextEntry' | 'autoFocus'> {
  id?: string
  min?: boolean
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  value?: string
  type?: InputValueType
  trim?: boolean
  autofocus?: boolean
  autoflex?: boolean
  /** 点击输入框外部时是否自动失焦，默认 true */
  blurOnOutsidePress?: boolean
  style?: StyleProp<TextStyle>
  onbeforechange?: (val: string) => string
  onchange?: (val: string) => void
  /** 输入内容变化时立即回调，对应 Svelte 的 bind:value */
  onChangeText?: (val: string) => void
  onsubmit?: (val: string) => void
  onkeydown?: (event: TextInputKeyPressEvent) => void
  onblur?: (event: BlurEvent) => void
}

export interface InputType {
  focus: () => void
  blur: () => void
}

const getKeyboardType = (type: InputValueType): TextInputProps['keyboardType'] => {
  switch (type) {
    case 'number':
      return 'numeric'
    case 'email':
      return 'email-address'
    case 'tel':
      return 'phone-pad'
    case 'url':
      return 'url'
    default:
      return undefined
  }
}

const Input = memo(
  forwardRef<InputType, InputProps>(
    (
      {
        id,
        min = false,
        placeholder,
        disabled = false,
        readonly = false,
        value,
        type = 'text',
        trim = false,
        autofocus = false,
        autoflex = false,
        blurOnOutsidePress = true,
        style,
        onbeforechange,
        onchange,
        onChangeText: onChangeTextProp,
        onsubmit,
        onkeydown,
        onblur,
        keyboardType,
        onBlur: onBlurProp,
        onFocus: onFocusProp,
        onKeyPress: onKeyPressProp,
        onSubmitEditing: onSubmitEditingProp,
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
          blur() {
            inputRef.current?.blur()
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
          if (readonly) return
          const newValue = trim ? text.trim() : text
          innerValueRef.current = newValue
          setInnerValue(newValue)
          onChangeTextProp?.(newValue)
        },
        [readonly, trim, onChangeTextProp]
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
          if (!readonly) {
            let newValue = innerValueRef.current.trim()
            if (onbeforechange) newValue = onbeforechange(newValue)
            if (newValue !== innerValueRef.current) {
              innerValueRef.current = newValue
              setInnerValue(newValue)
            }
            onchange?.(newValue)
          }
          onblur?.(event)
          onBlurProp?.(event)
        },
        [readonly, onbeforechange, onchange, onblur, onBlurProp]
      )

      const handleKeyPress = useCallback(
        (event: TextInputKeyPressEvent) => {
          onkeydown?.(event)
          onKeyPressProp?.(event)
        },
        [onkeydown, onKeyPressProp]
      )

      const handleSubmitEditing = useCallback(
        (event: TextInputSubmitEditingEvent) => {
          onsubmit?.(innerValueRef.current.trim())
          onSubmitEditingProp?.(event)
        },
        [onsubmit, onSubmitEditingProp]
      )

      const baseStyle = useMemo<StyleProp<TextStyle>>(
        () => [styles.input, min ? styles.min : null, autoflex ? styles.autoflex : null],
        [styles, min, autoflex]
      )

      const inputStyle = useMemo<StyleProp<TextStyle>>(
        () => [
          baseStyle,
          {
            color: colors['--color-button-font'],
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
          editable={!disabled && !readonly}
          secureTextEntry={type === 'password'}
          keyboardType={keyboardType ?? getKeyboardType(type)}
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor ?? colors['--color-font-label']}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyPress={handleKeyPress}
          onSubmitEditing={handleSubmitEditing}
          {...props}
        />
      )
    }
  )
)

Input.displayName = 'Input'

export default Input

const useStyles = createStyleHook({
  input: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    fontSize: 14,
    borderRadius: 3,
  },
  min: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontSize: 12,
  },
  autoflex: {
    flex: 1,
  },
})
