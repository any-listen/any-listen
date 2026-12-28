import { memo, useMemo } from 'react'

import SideListBase from '@/components/common/SideList'

import { useSettingsContentInsets } from './TabBar'

export interface SideListItem {
  id: string
}

export interface SideListProps<T extends SideListItem> {
  data: readonly T[]
  activeId: string
  onChange: (id: string) => void
  getLabel: (item: T) => string
}

function SideList<T extends SideListItem>({ data, activeId, onChange, getLabel }: SideListProps<T>) {
  const contentInsets = useSettingsContentInsets()
  const items = useMemo(() => data.map((item) => ({ id: item.id, label: getLabel(item) })), [data, getLabel])

  return <SideListBase data={items} activeId={activeId} contentInsets={contentInsets} onChange={onChange} />
}

const MemoSideList = memo(SideList) as typeof SideList

export default MemoSideList
