import { memo, useMemo } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import CheckBox from '@/components/base/CheckBox'
import Text from '@/components/base/Text'

export interface CheckboxItemProps {
  /** 兼容 Svelte 的 id，移动端不使用 */
  id?: string
  name: string
  desc?: string
  checked: boolean
  disabled?: boolean
  onChange: (checked: boolean) => void
  style?: StyleProp<ViewStyle>
}

const CheckboxItem = memo(({ name, desc, checked, disabled = false, onChange, style }: CheckboxItemProps) => {
  const styles = useStyles()
  const containerStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.container, style], [style, styles.container])

  return (
    <View style={containerStyle}>
      <CheckBox check={checked} label={name} disabled={disabled} onChange={onChange} />
      {desc ? (
        <Text style={styles.desc} size={12}>
          {desc}
        </Text>
      ) : null}
    </View>
  )
})

CheckboxItem.displayName = 'CheckboxItem'

export default CheckboxItem

const useStyles = createStyleHook({
  container: {
    maxWidth: '100%',
  },
  desc: {
    marginTop: 2,
    marginBottom: 2,
    opacity: 0.7,
  },
})
