import { useCallback, useMemo, useState } from 'react'
import { Pressable, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import AngleRightIcon from '@/assets/svgs/angle-right-solid.svg'
import { useColors } from '@/viewModules/theme/reactive'

import Icon from './Icon'
import Menu, { type MenuItem, type MenuList } from './Menu'
import Text from './Text'

export interface SelectionOption<T extends string | number = string | number> {
  label: string
  value: T
}

export interface SelectionProps<T extends string | number = string | number> {
  value: T
  list: ReadonlyArray<SelectionOption<T>>
  onChange: (value: T) => void
  title?: string
  placeholder?: string
  disabled?: boolean
  min?: boolean
  plain?: boolean
  /** 宽度随内容自适应（配合 maxWidth 使用） */
  autoWidth?: boolean
  style?: StyleProp<ViewStyle>
}

export default function Selection<T extends string | number = string | number>({
  value,
  list,
  onChange,
  title,
  placeholder,
  disabled = false,
  min = false,
  plain = false,
  autoWidth = false,
  style,
}: SelectionProps<T>) {
  const styles = useStyles()
  const colors = useColors()
  const [visible, setVisible] = useState(false)

  const selectedItem = useMemo(() => list.find((item) => item.value === value), [list, value])

  const menus = useMemo<MenuList<T>>(
    () =>
      list.map((item) => ({
        action: item.value,
        label: item.label,
        selected: item.value === value,
      })),
    [list, value]
  )

  const open = useCallback(() => {
    if (disabled) return
    setVisible(true)
  }, [disabled])

  const handleMenuClick = useCallback(
    (item: MenuItem<T>) => {
      if (item.action === value) return
      onChange(item.action)
    },
    [onChange, value]
  )

  const labelColor = selectedItem
    ? plain
      ? colors['--color-font']
      : colors['--color-button-font']
    : colors['--color-font-label']
  const iconColor = plain ? colors['--color-font'] : colors['--color-button-font']

  const fieldStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.field,
      min ? styles.fieldMin : null,
      {
        backgroundColor: plain ? 'transparent' : colors['--color-button-background'],
        opacity: disabled ? 0.4 : 1,
      },
      style,
    ],
    [colors, disabled, min, plain, style, styles.field, styles.fieldMin]
  )

  const fieldLabelStyle = useMemo<StyleProp<TextStyle>>(
    () => [autoWidth ? styles.fieldLabelAuto : styles.fieldLabel, { color: labelColor }],
    [autoWidth, labelColor, styles.fieldLabel, styles.fieldLabelAuto]
  )

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={open}
        style={fieldStyle}
      >
        <Text style={fieldLabelStyle} size={min ? 12 : 14} numberOfLines={1}>
          {selectedItem?.label ?? placeholder ?? ''}
        </Text>
        <View style={[styles.fieldIcon, min ? styles.fieldIconMin : null]}>
          <Icon icon={AngleRightIcon} size={min ? 10 : 12} color={iconColor} />
        </View>
      </Pressable>
      <Menu<T> visible={visible} title={title} menus={menus} onClick={handleMenuClick} onVisibleChange={setVisible} />
    </>
  )
}

const useStyles = createStyleHook({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  fieldMin: {
    height: 28,
    paddingHorizontal: 4,
  },
  fieldLabel: {
    flex: 1,
  },
  fieldLabelAuto: {
    flexShrink: 1,
  },
  fieldIcon: {
    marginLeft: 7,
    transform: [{ rotate: '90deg' }],
  },
  fieldIconMin: {
    marginLeft: 3,
  },
})
