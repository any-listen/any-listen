import { memo, useCallback } from 'react'

import { useI18n } from '@/i18n'

import SideList from '../SideList'
import { settings, type SettingSection } from './settings'

export interface SettingListProps {
  activeId: string
  onChange: (id: string) => void
}

const SettingList = memo(({ activeId, onChange }: SettingListProps) => {
  const t = useI18n()
  const getLabel = useCallback((item: SettingSection) => t(item.name), [t])

  return <SideList data={settings} activeId={activeId} onChange={onChange} getLabel={getLabel} />
})

SettingList.displayName = 'SettingList'

export default SettingList
