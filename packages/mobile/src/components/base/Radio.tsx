import { memo, useCallback, useMemo } from 'react'
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useColors } from '@/viewModules/theme/reactive'

import Checkbox from './CheckBox/Checkbox'
import Text from './Text'

export interface RadioProps {
  value: string | number
  checked: boolean
  label?: string
  disabled?: boolean
  accessibilityLabel?: string
  onSelect: (value: string | number) => void
  style?: StyleProp<ViewStyle>
}

const Radio = memo(({ value, checked, label, disabled = false, accessibilityLabel, onSelect, style }: RadioProps) => {
  const styles = useStyles()
  const colors = useColors()

  const tintColors = useMemo(
    () =>
      disabled
        ? {
            true: colors['--color-primary-alpha-600'],
            false: colors['--color-450'],
          }
        : {
            true: colors['--color-primary'],
            false: colors['--color-600'],
          },
    [colors, disabled]
  )

  const handleSelect = useCallback(() => {
    if (disabled || checked) return
    onSelect(value)
  }, [checked, disabled, onSelect, value])

  const containerStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.container, style], [style, styles.container])

  return (
    <View style={containerStyle}>
      <Checkbox
        status={checked ? 'checked' : 'unchecked'}
        disabled={disabled}
        onPress={handleSelect}
        tintColors={tintColors}
        accessible={!label}
        accessibilityRole="radio"
        accessibilityLabel={label ? undefined : accessibilityLabel}
      />
      {label ? (
        <TouchableOpacity
          style={styles.label}
          activeOpacity={0.3}
          disabled={disabled}
          accessibilityRole="radio"
          accessibilityState={{ checked, disabled }}
          accessibilityLabel={accessibilityLabel ?? label}
          onPress={handleSelect}
        >
          <Text color={disabled ? colors['--color-500'] : undefined} size={14}>
            {label}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  )
})

Radio.displayName = 'Radio'

export default Radio

const useStyles = createStyleHook({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  label: {
    flexShrink: 1,
  },
})
