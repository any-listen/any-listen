import { memo, useCallback, useMemo, type ReactNode, type RefObject } from 'react'
import { TouchableOpacity, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import BackIcon from '@/assets/svgs/back.svg'
import MultiplyIcon from '@/assets/svgs/multiply.svg'
import SearchIcon from '@/assets/svgs/search.svg'
import Icon from '@/components/base/Icon'
import Input, { type InputType } from '@/components/base/Input'
import { useI18n } from '@/i18n'
import { useColors } from '@/viewModules/theme/reactive'

export interface SearchInputFormProps {
  inputRef: RefObject<InputType | null>
  value: string
  placeholder: string
  disabled: boolean
  small: boolean
  searchicon?: ReactNode
  /** 输入内容变化时回调（原始输入值） */
  onChangeText?: (text: string) => void
  /** 键盘提交或点击搜索按钮时回调（未 trim，由容器处理） */
  onSubmit: (text: string) => void
  /** 点击清除按钮时回调 */
  onClear: () => void
  /** 输入框聚焦状态变化时回调 */
  onFocusChange: (focused: boolean) => void
  onBackPress?: () => void
}

const SearchInputForm = memo(
  ({
    inputRef,
    value,
    placeholder,
    disabled,
    small,
    searchicon,
    onChangeText,
    onSubmit,
    onClear,
    onFocusChange,
    onBackPress,
  }: SearchInputFormProps) => {
    const styles = useStyles()
    const colors = useColors()
    const t = useI18n()

    const handleFocus = useCallback(() => {
      onFocusChange(true)
    }, [onFocusChange])
    const handleBlur = useCallback(() => {
      onFocusChange(false)
    }, [onFocusChange])

    const handleSearchPress = useCallback(() => {
      onSubmit(value)
    }, [onSubmit, value])

    const formStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.form, small ? styles.formSmall : null], [styles, small])

    const inputStyle = useMemo<StyleProp<TextStyle>>(() => [styles.input, { color: colors['--color-font'] }], [styles, colors])

    return (
      <View style={formStyle}>
        {onBackPress ? (
          <TouchableOpacity
            style={styles.btn}
            activeOpacity={0.6}
            onPress={onBackPress}
            accessibilityRole="button"
            accessibilityLabel={t('btn_back')}
          >
            <Icon icon={BackIcon} size={16} colorKey="--color-button-font" />
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity
          style={styles.btn}
          activeOpacity={0.6}
          onPress={handleSearchPress}
          accessibilityRole="button"
          accessibilityLabel={t('btn_submit')}
        >
          {searchicon ?? <Icon icon={SearchIcon} size={16} colorKey="--color-button-font" />}
        </TouchableOpacity>
        <Input
          ref={inputRef}
          autoflex
          // 搜索框由 SearchInput 统一处理“点击外部收起”（命中区域含下拉列表）
          blurOnOutsidePress={false}
          disabled={disabled}
          value={value}
          placeholder={placeholder}
          placeholderTextColor={colors['--color-button-font']}
          returnKeyType="search"
          onChangeText={onChangeText}
          onsubmit={onSubmit}
          onFocus={handleFocus}
          onblur={handleBlur}
          style={inputStyle}
        />
        {value ? (
          <TouchableOpacity
            style={styles.btn}
            activeOpacity={0.6}
            onPress={onClear}
            accessibilityRole="button"
            accessibilityLabel={t('btn_clear')}
          >
            <Icon icon={MultiplyIcon} size={14} colorKey="--color-button-font" />
          </TouchableOpacity>
        ) : null}
      </View>
    )
  }
)

SearchInputForm.displayName = 'SearchInputForm'

export default SearchInputForm

const useStyles = createStyleHook({
  form: {
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 2,
  },
  formSmall: {
    height: 32,
  },
  input: {
    height: '100%',
    paddingLeft: 0,
    fontSize: 13.5,
    backgroundColor: 'transparent',
    borderRadius: 0,
  },
  btn: {
    height: '100%',
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
