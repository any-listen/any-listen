import { memo, useMemo } from 'react'
import { ScrollView, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { useColors } from '@/viewModules/theme/reactive'

import { useSettingsContentInsets } from '../TabBar'
import SettingItem from './SettingItem'
import type { SettingSection } from './settings'

export interface SettingViewProps {
  section: SettingSection
}

const SettingView = memo(({ section }: SettingViewProps) => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()
  const contentInsets = useSettingsContentInsets()

  const contentStyle = useMemo(
    () => [
      styles.content,
      {
        paddingTop: contentInsets.top,
        paddingBottom: contentInsets.bottom + styles.content.paddingBottom,
      },
    ],
    [contentInsets.bottom, contentInsets.top, styles.content]
  )

  const items = useMemo(
    () => section.list.map((item) => <SettingItem key={item.type === 'component' ? item.id : item.field} item={item} t={t} />),
    [section.list, t]
  )

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={contentStyle}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.title, { borderLeftColor: colors['--color-primary-alpha-700'] }]}>
        <Text size={15} style={styles.titleText}>
          {t(section.name)}
        </Text>
      </View>
      {items}
    </ScrollView>
  )
})

SettingView.displayName = 'AppSettingView'

export default SettingView

const useStyles = createStyleHook({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 24,
  },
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
