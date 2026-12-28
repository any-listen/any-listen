import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'
import { useColors } from '@/viewModules/theme/reactive'

export interface SettingTitleProps {
  title: string
}

const SettingTitle = memo(({ title }: SettingTitleProps) => {
  const styles = useStyles()
  const colors = useColors()

  return (
    <View style={[styles.title, { borderLeftColor: colors['--color-primary-alpha-700'] }]}>
      <Text size={15} style={styles.titleText} numberOfLines={2}>
        {title}
      </Text>
    </View>
  )
})

SettingTitle.displayName = 'ExtensionSettingTitle'

export default SettingTitle

const useStyles = createStyleHook({
  title: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    marginTop: 6,
    marginBottom: 15,
    borderLeftWidth: 5,
  },
  titleText: {
    fontWeight: '600',
  },
})
