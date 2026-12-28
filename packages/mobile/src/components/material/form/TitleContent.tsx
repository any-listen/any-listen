import { memo, useMemo, type ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'

export interface TitleContentProps {
  name?: string
  desc?: string
  style?: StyleProp<ViewStyle>
  children?: ReactNode
}

const TitleContent = memo(({ name, desc, style, children }: TitleContentProps) => {
  const styles = useStyles()
  const containerStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.container, style], [style, styles.container])
  const hasTitleContent = !!name || !!desc

  return (
    <View style={containerStyle}>
      {hasTitleContent ? (
        <View style={styles.titleContent}>
          {name ? (
            <Text style={styles.name} size={13}>
              {name}
            </Text>
          ) : null}
          {desc ? (
            <Text style={styles.desc} size={12}>
              {desc}
            </Text>
          ) : null}
        </View>
      ) : null}
      {children}
    </View>
  )
})

TitleContent.displayName = 'TitleContent'

export default TitleContent

const useStyles = createStyleHook({
  container: {
    marginBottom: 4,
  },
  titleContent: {
    marginBottom: 4,
  },
  name: {
    fontWeight: '600',
  },
  desc: {
    opacity: 0.7,
  },
})
