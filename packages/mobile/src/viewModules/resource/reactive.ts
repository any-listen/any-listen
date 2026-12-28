import { useMemo } from 'react'

import { useResourceList } from '@/viewModules/extension/reactive'
import { useSettingValue } from '@/viewModules/setting/reactive'

// 对应 views/Online/shared.svelte.ts 的 viewResourceMap，任一在线资源动作可用即视为在线资源可用
const ONLINE_RESOURCE_ACTIONS: AnyListen.Extension.ResourceAction[] = [
  'musicSearch',
  'songlistSearch',
  'albumSearch',
  'singerSearch',
  'songlist',
  'topSongs',
  'album',
  'singer',
]

const isOnlineResourceAvailable = (resourceList: AnyListen.Extension.ResourceList) => {
  const keys = Object.keys(resourceList.resources) as AnyListen.Extension.ResourceAction[]
  return keys.some((key) => ONLINE_RESOURCE_ACTIONS.includes(key))
}

export const useOnlineResourceAvailable = () => {
  const enabled = useSettingValue('onlineResource.enable')
  const resourceList = useResourceList()
  const available = useMemo(() => isOnlineResourceAvailable(resourceList), [resourceList])
  return enabled && available
}
