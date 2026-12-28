import { useCallback, useEffect, useRef, useState } from 'react'

import type { MusicListHandle } from '@/components/common/MusicList'
import { getListMusics, getListScrollPosition, saveListScrollPosition, userListExist } from '@/viewModules/musicLibrary/actions'
import { musicLibraryEvent } from '@/viewModules/musicLibrary/store/event'
import { pageState } from '@/viewModules/page/store/state'

const EMPTY_LIST: AnyListen.Music.MusicInfo[] = []

export const useLibraryListData = (ready: boolean, restored: boolean, selectedListId: string) => {
  const [list, setList] = useState<AnyListen.Music.MusicInfo[]>(EMPTY_LIST)
  const [loadedListId, setLoadedListId] = useState<string | null>(null)
  const [errorListId, setErrorListId] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [firstLoadDone, setFirstLoadDone] = useState(false)
  const firstLoadDoneRef = useRef(false)
  const musicListRef = useRef<MusicListHandle>(null)
  const pendingScrollPositionRef = useRef<number | null>(null)

  const loading = ready && !!selectedListId && loadedListId !== selectedListId && errorListId !== selectedListId
  const error = ready && !!selectedListId && errorListId === selectedListId

  useEffect(() => {
    if (!ready || !restored || !selectedListId) return
    let cancelled = false
    pendingScrollPositionRef.current = null

    const refreshList = () => {
      void getListMusics(selectedListId).then((_list) => {
        if (cancelled) return
        setList([..._list])
        setLoadedListId(selectedListId)
        setErrorListId(null)
      })
    }

    void Promise.all([getListMusics(selectedListId), getListScrollPosition(selectedListId)])
      .then(([_list, scrollPosition]) => {
        if (cancelled) return
        pendingScrollPositionRef.current = scrollPosition
        setList([..._list])
        setLoadedListId(selectedListId)
        setErrorListId(null)
      })
      .catch(() => {
        if (cancelled) return
        setList(EMPTY_LIST)
        setErrorListId(selectedListId)
      })

    const unsubListMusicChanged = musicLibraryEvent.on('listMusicChanged', (ids) => {
      if (!ids.includes(selectedListId) || !userListExist(selectedListId)) return
      refreshList()
    })
    const unsubListMusicUpdated = musicLibraryEvent.on('listMusicUpdated', (updateInfo) => {
      if (!updateInfo.has(selectedListId) || !userListExist(selectedListId)) return
      refreshList()
    })

    return () => {
      cancelled = true
      unsubListMusicChanged()
      unsubListMusicUpdated()
    }
  }, [ready, reloadKey, restored, selectedListId])

  useEffect(() => {
    if (!ready || !restored || !selectedListId) return
    if (loadedListId !== selectedListId && errorListId !== selectedListId) return
    const position = pendingScrollPositionRef.current
    pendingScrollPositionRef.current = null
    const pendingScrollListTo = pageState.scrollListTo
    const hasPendingJump = pendingScrollListTo?.source === 'local' && pendingScrollListTo.listId === selectedListId
    requestAnimationFrame(() => {
      // 跨列表跳转时不恢复原滚动位置，由列表跳转逻辑直接定位到目标歌曲
      if (!hasPendingJump && position != null) musicListRef.current?.setScrollPosition(position)
      if (firstLoadDoneRef.current) return
      firstLoadDoneRef.current = true
      setFirstLoadDone(true)
    })
  }, [errorListId, loadedListId, ready, restored, selectedListId])

  const reload = useCallback(() => {
    setLoadedListId(null)
    setErrorListId(null)
    setReloadKey((key) => key + 1)
  }, [])

  const handleScroll = useCallback(
    (pos: number) => {
      if (!selectedListId) return
      void saveListScrollPosition(selectedListId, pos)
    },
    [selectedListId]
  )

  return {
    list: loading ? EMPTY_LIST : list,
    loading,
    error,
    loadedListId,
    errorListId,
    firstLoadDone,
    reload,
    musicListRef,
    handleScroll,
  }
}
