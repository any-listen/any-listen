import { useCallback, useMemo } from 'react'
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { BORDER_RADIUS, PADDING_HORIZONTAL } from '@/shared/constants'
import { useColors } from '@/viewModules/theme/reactive'

import Icon, { type SvgComponent } from './Icon'
import Text from './Text'

export type TabAlign = 'left' | 'center' | 'right'

export interface TabProps<T, K extends keyof T = keyof T> {
  list: readonly T[]
  itemkey: K
  itemlabel: keyof T
  itemicon?: keyof T
  value?: T[K]
  align?: TabAlign
  min?: boolean
  disabled?: boolean
  onChange?: (item: T) => void
  onItemLayout?: (index: number, layout: { x: number; y: number; width: number; height: number }) => void
  style?: StyleProp<ViewStyle>
}

function Tab<T, K extends keyof T = keyof T>({
  list,
  itemkey,
  itemlabel,
  itemicon,
  value,
  align = 'left',
  min = false,
  disabled = false,
  onChange,
  onItemLayout,
  style,
}: TabProps<T, K>) {
  const styles = useStyle()
  const colors = useColors()

  const handleToggle = useCallback(
    (item: T) => {
      if (item[itemkey] === value) return
      onChange?.(item)
    },
    [itemkey, onChange, value]
  )

  const handlePressList = useMemo(
    () =>
      list.map((item) => () => {
        handleToggle(item)
      }),
    [handleToggle, list]
  )

  const activeBackgroundColor = colors['--color-primary-light-300-alpha-700']
  const activeItemStyle = useMemo<ViewStyle>(() => ({ backgroundColor: activeBackgroundColor }), [activeBackgroundColor])
  const activeColor = colors['--color-primary']

  const containerStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.list,
      min ? styles.listMin : null,
      align === 'center' ? styles.listCenter : align === 'right' ? styles.listRight : null,
      disabled ? styles.disabled : null,
      style,
    ],
    [align, disabled, min, style, styles]
  )

  return (
    <View style={containerStyle}>
      {list.map((item, index) => {
        const itemValue = item[itemkey]
        const active = itemValue === value
        const label = item[itemlabel] as string
        const icon = itemicon ? (item[itemicon] as SvgComponent | undefined) : undefined
        return (
          <TouchableOpacity
            key={String(itemValue)}
            style={[styles.item, min ? styles.itemMin : null, active ? activeItemStyle : null]}
            activeOpacity={0.6}
            disabled={disabled}
            accessibilityRole="tab"
            accessibilityState={{ selected: active, disabled }}
            accessibilityLabel={label}
            onLayout={
              onItemLayout
                ? (event) => {
                    onItemLayout(index, event.nativeEvent.layout)
                  }
                : undefined
            }
            onPress={handlePressList[index]}
          >
            {icon ? <Icon icon={icon} size={15} color={active ? activeColor : undefined} /> : null}
            <Text size={14} color={active ? activeColor : undefined} numberOfLines={1}>
              {label}
            </Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

export default Tab

const useStyle = createStyleHook({
  list: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  listMin: {
    gap: 4,
  },
  listCenter: {
    justifyContent: 'center',
  },
  listRight: {
    justifyContent: 'flex-end',
  },
  disabled: {
    opacity: 0.5,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
    flexGrow: 0,
    paddingVertical: 8,
    paddingHorizontal: PADDING_HORIZONTAL,
    borderRadius: BORDER_RADIUS,
  },
  // itemMiddle: {
  //   paddingHorizontal: 8,
  //   paddingVertical: 6,
  // },
  itemMin: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
})
