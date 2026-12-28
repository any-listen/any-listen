import { LIST_IDS } from '@any-listen/common/constants'
import { useCallback, useSyncExternalStore } from 'react'

import { i18n, languageChangeEvent } from '@/i18n'

import { getSubUserLists, initListCover } from './store/actions'
import { musicLibraryEvent } from './store/event'
import { musicLibraryState } from './store/state'

const getDefaultLists = (): AnyListen.List.MyListInfo[] => [
  { ...musicLibraryState.loveList, name: i18n.t('list_name__love') },
  { ...musicLibraryState.defaultList, name: i18n.t('list_name__default') },
]

let defaultListsSnapshot: AnyListen.List.MyListInfo[] | null = null
let defaultListsLove: AnyListen.List.MyLoveListInfo | null = null
let defaultListsDefault: AnyListen.List.MyDefaultListInfo | null = null
let defaultListsLocale: string | null = null
const getDefaultListsSnapshot = () => {
  const loveList = musicLibraryState.loveList
  const defaultList = musicLibraryState.defaultList
  const locale = i18n.locale
  if (
    defaultListsSnapshot &&
    defaultListsLove === loveList &&
    defaultListsDefault === defaultList &&
    defaultListsLocale === locale
  ) {
    return defaultListsSnapshot
  }
  defaultListsLove = loveList
  defaultListsDefault = defaultList
  defaultListsLocale = locale
  defaultListsSnapshot = getDefaultLists()
  return defaultListsSnapshot
}

const subscribeDefaultLists = (onStoreChange: () => void) => {
  const handleListChanged = (ids: string[]) => {
    if (!ids.includes(LIST_IDS.DEFAULT) && !ids.includes(LIST_IDS.LOVE)) return
    onStoreChange()
  }
  const unsubListChanged = musicLibraryEvent.on('listChanged', handleListChanged)
  const unsubLanguageChange = languageChangeEvent.on(onStoreChange)
  return () => {
    unsubListChanged()
    unsubLanguageChange()
  }
}

export const useDefaultLists = () => {
  return useSyncExternalStore(subscribeDefaultLists, getDefaultListsSnapshot)
}

let lastPlayListSnapshot: AnyListen.List.MyLastPlayListInfo | null = null
let lastPlayListDep: AnyListen.List.MyLastPlayListInfo | null = null
let lastPlayListLocale: string | null = null
const getLastPlayListSnapshot = () => {
  const lastPlayList = musicLibraryState.lastPlayList
  const locale = i18n.locale
  if (lastPlayListSnapshot && lastPlayListDep === lastPlayList && lastPlayListLocale === locale) {
    return lastPlayListSnapshot
  }
  lastPlayListDep = lastPlayList
  lastPlayListLocale = locale
  lastPlayListSnapshot = { ...lastPlayList, name: i18n.t('list_name__last_play') }
  return lastPlayListSnapshot
}

const subscribeLastPlayList = (onStoreChange: () => void) => {
  const handleListChanged = (ids: string[]) => {
    if (!ids.includes(LIST_IDS.LAST_PLAYED)) return
    onStoreChange()
  }
  const unsubListChanged = musicLibraryEvent.on('listChanged', handleListChanged)
  const unsubLanguageChange = languageChangeEvent.on(onStoreChange)
  return () => {
    unsubListChanged()
    unsubLanguageChange()
  }
}

export const useLastPlayList = () => {
  return useSyncExternalStore(subscribeLastPlayList, getLastPlayListSnapshot)
}

export const useUserList = (parentId: AnyListen.List.ParentId) => {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      return musicLibraryEvent.on('listSubListChanged', (ids) => {
        if (!ids.includes(parentId)) return
        onStoreChange()
      })
    },
    [parentId]
  )
  const getSnapshot = useCallback(() => getSubUserLists(parentId), [parentId])
  return useSyncExternalStore(subscribe, getSnapshot)
}

export const useFetchingListStatus = (id = '') => {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      return musicLibraryEvent.on('fetchingListStatusUpdated', (_id) => {
        if (_id !== id) return
        onStoreChange()
      })
    },
    [id]
  )
  const getSnapshot = useCallback(() => !!musicLibraryState.fetchingListStatus[id], [id])
  return useSyncExternalStore(subscribe, getSnapshot)
}

const subscribeUserListInited = (onStoreChange: () => void) => musicLibraryEvent.on('userListInited', onStoreChange)
const getUserListInitedSnapshot = () => musicLibraryState.userListInited
export const useUserListInited = () => {
  return useSyncExternalStore(subscribeUserListInited, getUserListInitedSnapshot)
}

export const useListCover = (listInfo?: AnyListen.List.MyListInfo) => {
  const listId = listInfo?.id ?? ''
  const listType = listInfo?.type
  const metaPic = listInfo?.meta.pic ?? ''

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (!listId || listType === 'default' || metaPic) return () => {}
      if (!musicLibraryState.listCoverMap.get(listId)) void initListCover(listId)
      const unsubCover = musicLibraryEvent.on('listCoverUpdated', (id) => {
        if (id !== listId) return
        onStoreChange()
      })
      const unsubMusicChanged = musicLibraryEvent.on('anyListMusicChanged', (ids) => {
        if (!ids.includes(listId)) return
        void initListCover(listId)
      })
      return () => {
        unsubCover()
        unsubMusicChanged()
      }
    },
    [listId, listType, metaPic]
  )
  const getSnapshot = useCallback(() => {
    if (!listId) return null
    if (metaPic) return metaPic
    return musicLibraryState.listCoverMap.get(listId) ?? null
  }, [listId, metaPic])

  return useSyncExternalStore(subscribe, getSnapshot)
}
