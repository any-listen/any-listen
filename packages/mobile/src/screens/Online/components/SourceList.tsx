import { memo, useMemo } from 'react'

import SideList from '@/components/common/SideList'
import { extI18n } from '@/viewModules/extension/i18n'
import { useExtensionI18nVersion } from '@/viewModules/extension/reactive'
import type { OnlineSource } from '@/viewModules/resource/online/shared'

import { useOnlineContentInsets } from './Header'

interface SourceListProps {
  sources: readonly OnlineSource[]
  activeId?: string
  onChange: (id: string) => void
}

const SourceList = memo(({ sources, activeId, onChange }: SourceListProps) => {
  const contentInsets = useOnlineContentInsets()
  const i18nVersion = useExtensionI18nVersion()
  const items = useMemo(
    () => sources.map((source) => ({ id: source.sId, label: extI18n.t(source.extensionId, source.name) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 扩展文案更新后需要重建来源列表
    [i18nVersion, sources]
  )

  if (!sources.length) return null

  return <SideList data={items} activeId={activeId} contentInsets={contentInsets} onChange={onChange} />
})

SourceList.displayName = 'OnlineSourceList'

export default SourceList
