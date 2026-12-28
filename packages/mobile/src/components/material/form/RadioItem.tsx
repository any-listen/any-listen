import { useCallback, useMemo } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Radio from '@/components/base/Radio'
import Text from '@/components/base/Text'

export interface RadioItemProps<T extends string | number = string | number> {
  /** 兼容 Svelte 的 id，移动端不使用 */
  id?: string
  name: string
  desc?: string
  value: T
  checked: boolean
  disabled?: boolean
  onSelect: (value: T) => void
  style?: StyleProp<ViewStyle>
}

export default function RadioItem<T extends string | number = string | number>({
  name,
  desc,
  value,
  checked,
  disabled = false,
  onSelect,
  style,
}: RadioItemProps<T>) {
  const styles = useStyles()

  const handleSelect = useCallback(
    (nextValue: string | number) => {
      onSelect(nextValue as T)
    },
    [onSelect]
  )

  const containerStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.container, style], [style, styles.container])

  return (
    <View style={containerStyle}>
      <Radio label={name} value={value} checked={checked} disabled={disabled} onSelect={handleSelect} />
      {desc ? (
        <Text style={styles.desc} size={12}>
          {desc}
        </Text>
      ) : null}
    </View>
  )
}

const useStyles = createStyleHook({
  container: {
    maxWidth: '100%',
  },
  desc: {
    marginTop: 2,
    marginBottom: 6,
    opacity: 0.7,
  },
})
