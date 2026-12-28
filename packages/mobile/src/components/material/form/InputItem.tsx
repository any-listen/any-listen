import { memo } from 'react'
import type { StyleProp, TextInputProps, ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Input from '@/components/base/Input'
import Textarea from '@/components/base/Textarea'

import TitleContent from './TitleContent'

export interface InputItemProps {
  id?: string
  name?: string
  desc?: string
  placeholder?: string
  value?: string
  password?: boolean
  textarea?: boolean
  autofocus?: boolean
  disabled?: boolean
  keyboardType?: TextInputProps['keyboardType']
  /** 失焦提交前转换值，用于校验/格式化输入 */
  onBeforeChange?: (value: string) => string
  /** 输入内容变化时立即回调（对应 Svelte 的 bind:value） */
  onChangeText?: (value: string) => void
  /** 输入完成/失焦时回调（对应 Svelte Input 的 onchange） */
  onChange?: (value: string) => void
  style?: StyleProp<ViewStyle>
}

const InputItem = memo(
  ({
    id,
    name,
    desc,
    placeholder,
    value,
    password = false,
    textarea = false,
    autofocus = false,
    disabled = false,
    keyboardType,
    onBeforeChange,
    onChangeText,
    onChange,
    style,
  }: InputItemProps) => {
    const styles = useStyles()

    return (
      <TitleContent name={name} desc={desc} style={style}>
        {textarea ? (
          <Textarea
            id={id}
            value={value}
            placeholder={placeholder}
            autofocus={autofocus}
            disabled={disabled}
            keyboardType={keyboardType}
            onChangeText={onChangeText}
            onchange={onChange}
            style={styles.field}
          />
        ) : (
          <Input
            id={id}
            value={value}
            type={password ? 'password' : 'text'}
            placeholder={placeholder}
            autofocus={autofocus}
            disabled={disabled}
            keyboardType={keyboardType}
            onbeforechange={onBeforeChange}
            onChangeText={onChangeText}
            onchange={onChange}
            style={styles.field}
          />
        )}
      </TitleContent>
    )
  }
)

InputItem.displayName = 'InputItem'

export default InputItem

const useStyles = createStyleHook({
  field: {
    width: '100%',
  },
})
