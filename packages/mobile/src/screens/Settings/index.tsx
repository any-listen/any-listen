import { useCallback, useMemo, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import PageContent, { useFloatingPadding } from '@/components/common/PageContent'
import { useI18n } from '@/i18n'

import AppSetting from './AppSetting'
import ExtensionSetting from './ExtensionSetting'
import Logs from './Logs'
import { type SettingsViewType, settingsViewTypes } from './shared'
import SettingsTabBar, { type SettingsTabItem } from './TabBar'

export default function SettingsScreen() {
  const styles = useStyles()
  const t = useI18n()
  const floatingPadding = useFloatingPadding()
  const [activeView, setActiveView] = useState<SettingsViewType>('app')

  const tabs = useMemo<SettingsTabItem[]>(
    () =>
      settingsViewTypes.map((id) => ({
        id,
        label: t(`settings__type_${id}`),
      })),
    [t]
  )

  const handleTabChange = useCallback((item: SettingsTabItem) => {
    setActiveView(item.id)
  }, [])

  return (
    <PageContent>
      <View style={styles.root}>
        {activeView === 'app' ? <AppSetting /> : null}
        {activeView === 'extension' ? <ExtensionSetting /> : null}
        {activeView === 'logs' ? <Logs /> : null}
        <SettingsTabBar
          list={tabs}
          value={activeView}
          topOffset={floatingPadding.paddingTop}
          showShadow={activeView !== 'logs'}
          onChange={handleTabChange}
        />
      </View>
    </PageContent>
  )
}

const useStyles = createStyleHook({
  root: {
    flex: 1,
  },
})
