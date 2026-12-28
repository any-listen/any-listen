import { useCallback, useSyncExternalStore } from 'react'

import { extensionEvent } from '@/viewModules/extension/store/event'
import { extensionState } from '@/viewModules/extension/store/state'

import {
  buildOnlineSourceList,
  onlineSearchTypeActionMap,
  onlineSearchTypes,
  onlineViewResourceMap,
  onlineViewTypes,
  type OnlineSearchType,
  type OnlineSource,
  type OnlineViewType,
} from './shared'
import { onlineEvent } from './store/event'
import { onlineState } from './store/state'

const subscribeOnlineState = (callback: () => void) => onlineEvent.on('updated', callback)
const subscribeResourceList = (callback: () => void) => extensionEvent.on('resourceListUpdated', callback)

const getViewType = () => onlineState.viewType
export const useOnlineViewType = () => useSyncExternalStore(subscribeOnlineState, getViewType)

const getSearchType = () => onlineState.searchType
export const useOnlineSearchType = () => useSyncExternalStore(subscribeOnlineState, getSearchType)

const getSourceId = () => onlineState.sourceId
export const useOnlineSourceId = () => useSyncExternalStore(subscribeOnlineState, getSourceId)

const getQuery = () => onlineState.query
export const useOnlineQueryText = () => useSyncExternalStore(subscribeOnlineState, getQuery)

const getPage = () => onlineState.page
export const useOnlinePage = () => useSyncExternalStore(subscribeOnlineState, getPage)

const getSonglistTag = () => onlineState.songlistTag
export const useOnlineSonglistTag = () => useSyncExternalStore(subscribeOnlineState, getSonglistTag)

const getSonglistSort = () => onlineState.songlistSort
export const useOnlineSonglistSort = () => useSyncExternalStore(subscribeOnlineState, getSonglistSort)

let viewTypesSnapshot: {
  resourceList: AnyListen.Extension.ResourceList
  list: readonly OnlineViewType[]
} | null = null
const getViewTypesSnapshot = () => {
  const resourceList = extensionState.resourceList
  if (viewTypesSnapshot?.resourceList === resourceList) return viewTypesSnapshot.list
  const list = onlineViewTypes.filter((type) =>
    onlineViewResourceMap[type].some((action) => (resourceList.resources[action]?.length ?? 0) > 0)
  )
  viewTypesSnapshot = { resourceList, list }
  return list
}
export const useOnlineViewTypes = () => useSyncExternalStore(subscribeResourceList, getViewTypesSnapshot)

let searchTypesSnapshot: {
  resourceList: AnyListen.Extension.ResourceList
  list: readonly OnlineSearchType[]
} | null = null
const getSearchTypesSnapshot = () => {
  const resourceList = extensionState.resourceList
  if (searchTypesSnapshot?.resourceList === resourceList) return searchTypesSnapshot.list
  const list = onlineSearchTypes.filter((type) => (resourceList.resources[onlineSearchTypeActionMap[type]]?.length ?? 0) > 0)
  searchTypesSnapshot = { resourceList, list }
  return list
}
export const useOnlineSearchTypes = () => useSyncExternalStore(subscribeResourceList, getSearchTypesSnapshot)

const sourceListCache = new Map<
  AnyListen.Extension.ResourceAction,
  {
    resourceList: AnyListen.Extension.ResourceList
    list: OnlineSource[]
  }
>()
const getSourceListSnapshot = (action: AnyListen.Extension.ResourceAction) => {
  const resourceList = extensionState.resourceList
  const cached = sourceListCache.get(action)
  if (cached?.resourceList === resourceList) return cached.list
  const list = buildOnlineSourceList(resourceList.resources[action])
  sourceListCache.set(action, { resourceList, list })
  return list
}
export const useOnlineSourceList = (action: AnyListen.Extension.ResourceAction) => {
  const getSnapshot = useCallback(() => getSourceListSnapshot(action), [action])
  return useSyncExternalStore(subscribeResourceList, getSnapshot)
}

export const useOnlineSearchSourceList = (searchType: OnlineSearchType) => {
  const action = onlineSearchTypeActionMap[searchType]
  return useOnlineSourceList(action)
}
