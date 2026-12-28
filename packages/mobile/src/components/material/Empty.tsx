import { memo, useMemo } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { createStyle } from '@/shared/tools'

export interface EmptyProps {
  /** 空状态提示文案，不设置时显示默认的“暂无数据” */
  label?: string
  /** 外层容器样式 */
  style?: StyleProp<ViewStyle>
}

const Empty = memo(({ label, style }: EmptyProps) => {
  const t = useI18n()
  const containerStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.root, style], [style])

  return (
    <View style={containerStyle}>
      <Text size={15} colorKey="--color-font-label">
        {label || t('no_item')}
      </Text>
    </View>
  )
})

Empty.displayName = 'Empty'

export default Empty

const styles = createStyle({
  root: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
