import { useCallback, useEffect, useMemo, useRef } from 'react'
import { StyleSheet, TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useColors } from '@/viewModules/theme/reactive'

import BottomSheet from './BottomSheet'
import Text, { type TextProps } from './Text'

export interface MenuItem<T extends string | number = string> {
  action: T
  label: string
  disabled?: boolean
  /** 是否为选中项 */
  selected?: boolean
  /** 指定菜单项文字颜色（主题色 key） */
  colorKey?: TextProps['colorKey']
}

export type MenuList<T extends string | number = string> = ReadonlyArray<MenuItem<T> | null>

export interface MenuProps<T extends string | number = string> {
  visible: boolean
  menus: MenuList<T>
  title?: string
  /** 点击可用菜单项时回调 */
  onClick?: (item: MenuItem<T>) => void
  /** 菜单隐藏时回调 */
  onHide?: () => void
  /** 请求变更可见状态（对应 Svelte 的 bind:visible） */
  onVisibleChange?: (visible: boolean) => void
}

export default function Menu<T extends string | number = string>({
  visible,
  menus,
  title,
  onClick,
  onHide,
  onVisibleChange,
}: MenuProps<T>) {
  const styles = useStyles()
  const colors = useColors()
  const visibleRef = useRef(visible)

  const onClickRef = useRef(onClick)
  const onHideRef = useRef(onHide)
  const onVisibleChangeRef = useRef(onVisibleChange)
  useEffect(() => {
    visibleRef.current = visible
  }, [visible])
  useEffect(() => {
    onClickRef.current = onClick
    onHideRef.current = onHide
    onVisibleChangeRef.current = onVisibleChange
  }, [onClick, onHide, onVisibleChange])

  const handleVisibleChange = useCallback((nextVisible: boolean) => {
    if (nextVisible) {
      onVisibleChangeRef.current?.(true)
      return
    }
    if (!visibleRef.current) return
    visibleRef.current = false
    onVisibleChangeRef.current?.(false)
    onHideRef.current?.()
  }, [])

  const handleItemPress = useCallback(
    (item: MenuItem<T>) => {
      if (item.disabled) return
      onClickRef.current?.(item)
      handleVisibleChange(false)
    },
    [handleVisibleChange]
  )

  const dividerStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.divider, { borderTopColor: colors['--color-primary-background-active'] }],
    [colors, styles.divider]
  )

  return (
    <BottomSheet visible={visible} title={title} contentStyle={styles.content} onVisibleChange={handleVisibleChange}>
      {menus.map((item, index) => {
        if (!item) return <View key={`divider_${index}`} style={dividerStyle} />
        const selected = !!item.selected
        return (
          <TouchableOpacity
            key={`${item.action}_${index}`}
            style={[
              styles.item,
              item.disabled ? styles.itemDisabled : null,
              selected ? { backgroundColor: colors['--color-primary-background-selected'] } : null,
            ]}
            activeOpacity={0.5}
            disabled={item.disabled}
            accessibilityRole="button"
            accessibilityState={{ disabled: !!item.disabled, selected }}
            onPress={() => {
              handleItemPress(item)
            }}
          >
            <Text
              style={selected ? styles.itemTextSelected : styles.itemText}
              colorKey={selected ? '--color-button-font-selected' : item.colorKey}
              size={15}
              numberOfLines={2}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        )
      })}
    </BottomSheet>
  )
}

const useStyles = createStyleHook({
  content: {
    paddingVertical: 4,
  },
  item: {
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemDisabled: {
    opacity: 0.4,
  },
  itemText: {
    textAlign: 'center',
  },
  itemTextSelected: {
    textAlign: 'center',
    fontWeight: '600',
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
})
