import { memo, useMemo } from 'react'
import { ScrollView } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { extI18n } from '@/viewModules/extension/i18n'

import SettingItem from './SettingItem'
import type { UpdateSettingHandler } from './settingItemConfig'
import SettingTitle from './SettingTitle'

export interface SettingViewProps {
  setting: AnyListen.Extension.ExtensionSetting
  onUpdate: UpdateSettingHandler
  contentPaddingTop?: number
  contentPaddingBottom?: number
}

const SettingView = memo(({ setting, onUpdate, contentPaddingTop = 0, contentPaddingBottom = 0 }: SettingViewProps) => {
  const styles = useStyles()
  const t = useI18n()
  const { id, settingItems } = setting

  const contentStyle = useMemo(
    () => [
      styles.content,
      {
        paddingTop: contentPaddingTop,
        paddingBottom: styles.content.paddingBottom + contentPaddingBottom,
      },
    ],
    [contentPaddingBottom, contentPaddingTop, styles.content]
  )

  const items = useMemo(
    () => settingItems.map((item) => <SettingItem key={item.field} extId={id} item={item} onUpdate={onUpdate} />),
    [id, onUpdate, settingItems]
  )

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={contentStyle}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <SettingTitle title={extI18n.t(id, setting.name)} />
      {settingItems.length ? (
        items
      ) : (
        <Text size={14} colorKey="--color-font-label" style={styles.empty}>
          {t('no_item')}
        </Text>
      )}
    </ScrollView>
  )
})

SettingView.displayName = 'ExtensionSettingView'

export default SettingView

const useStyles = createStyleHook({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 24,
  },
  empty: {
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
})
