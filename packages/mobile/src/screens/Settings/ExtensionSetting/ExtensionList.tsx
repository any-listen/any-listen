import { memo } from 'react'

import { extI18n } from '@/viewModules/extension/i18n'

import SideList from '../SideList'

const getLabel = (item: AnyListen.Extension.ExtensionSetting) => extI18n.t(item.id, item.name)

export interface ExtensionListProps {
  list: readonly AnyListen.Extension.ExtensionSetting[]
  activeId: string
  onChange: (id: string) => void
}

const ExtensionList = memo(({ list, activeId, onChange }: ExtensionListProps) => {
  return <SideList data={list} activeId={activeId} onChange={onChange} getLabel={getLabel} />
})

ExtensionList.displayName = 'ExtensionSettingList'

export default ExtensionList
