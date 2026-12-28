import { LIST_IDS } from '@any-listen/common/constants'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { getListPrevSelectId, saveListPrevSelectId } from '@/viewModules/musicLibrary/actions'
import { useDefaultLists, useLastPlayList, useUserList, useUserListInited } from '@/viewModules/musicLibrary/reactive'
import { useLibrarySelectedListId } from '@/viewModules/page/reactive'
import { setLibrarySelectedListId } from '@/viewModules/page/store/commit'

import { hasLibraryList } from './shared'

export const useLibrarySelectedList = () => {
  const selectedListId = useLibrarySelectedListId()
  const defaultLists = useDefaultLists()
  const lastPlayList = useLastPlayList()
  const userLists = useUserList(null)
  const userListInited = useUserListInited()
  const [restored, setRestored] = useState(false)

  useEffect(() => {
    if (!userListInited || restored) return
    let cancelled = false
    const restore = async () => {
      try {
        if (selectedListId === LIST_IDS.LAST_PLAYED) return
        const prevId = await getListPrevSelectId()
        if (cancelled) return
        setLibrarySelectedListId(
          prevId && prevId !== LIST_IDS.LAST_PLAYED && hasLibraryList(prevId, defaultLists, userLists, lastPlayList)
            ? prevId
            : LIST_IDS.LOVE
        )
      } catch {
        if (cancelled) return
        setLibrarySelectedListId(LIST_IDS.LOVE)
      } finally {
        if (!cancelled) setRestored(true)
      }
    }
    void restore()
    return () => {
      cancelled = true
    }
  }, [defaultLists, lastPlayList, restored, selectedListId, userListInited, userLists])

  const selectedListInfo = useMemo<AnyListen.List.MyListInfo | undefined>(() => {
    return (
      defaultLists.find((item) => item.id === selectedListId) ??
      (selectedListId === lastPlayList.id ? lastPlayList : undefined) ??
      userLists.find((item) => item.id === selectedListId)
    )
  }, [defaultLists, lastPlayList, selectedListId, userLists])
  const hasSelectedList = selectedListInfo != null

  useEffect(() => {
    if (!restored || hasSelectedList) return
    setLibrarySelectedListId(LIST_IDS.LOVE)
  }, [hasSelectedList, restored])

  useEffect(() => {
    if (!restored || !hasSelectedList) return
    if (selectedListId === LIST_IDS.LAST_PLAYED) return
    void saveListPrevSelectId(selectedListId)
  }, [hasSelectedList, restored, selectedListId])

  const listExists = useCallback(
    (listId: string) => hasLibraryList(listId, defaultLists, userLists, lastPlayList),
    [defaultLists, lastPlayList, userLists]
  )

  return {
    selectedListId,
    selectedListInfo,
    restored,
    hasList: listExists,
  }
}
