import { useCallback, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'

import SettingList from './SettingList'
import { settings } from './settings'
import SettingView from './SettingView'

const defaultSection = settings[0]
const sectionMap = new Map(settings.map((section) => [section.id, section]))

export default function AppSetting() {
  const styles = useStyles()
  const [activeId, setActiveId] = useState(defaultSection.id)
  const activeSection = sectionMap.get(activeId) ?? defaultSection

  const handleChange = useCallback((id: string) => {
    requestAnimationFrame(() => {
      setActiveId(id)
    })
  }, [])

  return (
    <View style={styles.container}>
      <SettingList activeId={activeSection.id} onChange={handleChange} />
      <View style={styles.view}>
        <SettingView section={activeSection} />
      </View>
    </View>
  )
}

const useStyles = createStyleHook({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  view: {
    flex: 1,
    minWidth: 0,
    marginLeft: 8,
    marginRight: 8,
  },
})
