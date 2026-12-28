import { type RefObject, useEffect, useRef, useState } from 'react'

import type { MusicListHandle } from '@/components/common/MusicList'
import { setLibrarySelectedListId, setScrollListTo } from '@/viewModules/page/store/commit'
import { pageEvent } from '@/viewModules/page/store/event'
import { pageState, type ScrollListToParams } from '@/viewModules/page/store/state'

interface PendingScrollRequest {
  params: ScrollListToParams
  animate: boolean
}

export interface UseLibraryScrollToOptions {
  ready: boolean
  restored: boolean
  selectedListId: string
  list: AnyListen.Music.MusicInfo[]
  loading: boolean
  loadedListId: string | null
  errorListId: string | null
  hasList: (listId: string) => boolean
  musicListRef: RefObject<MusicListHandle | null>
}

export const useLibraryScrollTo = ({
  ready,
  restored,
  selectedListId,
  list,
  loading,
  loadedListId,
  errorListId,
  hasList,
  musicListRef,
}: UseLibraryScrollToOptions) => {
  const pendingScrollRequestRef = useRef<PendingScrollRequest | null>(null)
  const [scrollRequestId, setScrollRequestId] = useState(0)

  useEffect(() => {
    return pageEvent.on('scrollListTo', (_listId, source) => {
      if (source !== 'local') return
      setScrollRequestId((id) => id + 1)
    })
  }, [])

  useEffect(() => {
    if (!ready || !restored) return
    const scrollListTo = pageState.scrollListTo
    if (scrollListTo?.source !== 'local') {
      pendingScrollRequestRef.current = null
      return
    }

    let pendingRequest = pendingScrollRequestRef.current
    if (pendingRequest?.params !== scrollListTo) {
      pendingRequest = {
        params: scrollListTo,
        animate: selectedListId === scrollListTo.listId,
      }
      pendingScrollRequestRef.current = pendingRequest
    }

    const targetListId = scrollListTo.listId
    if (selectedListId !== targetListId) {
      if (!hasList(targetListId)) {
        pendingScrollRequestRef.current = null
        setScrollListTo(null)
        return
      }
      setLibrarySelectedListId(targetListId)
      return
    }

    if (errorListId === selectedListId) {
      pendingScrollRequestRef.current = null
      setScrollListTo(null)
      return
    }
    if (loading || loadedListId !== selectedListId) return

    const index = list.findIndex((item) => item.id === scrollListTo.musicInfo.id)
    requestAnimationFrame(() => {
      if (index >= 0) musicListRef.current?.setScrollIndex(index, pendingRequest.animate)
      pendingScrollRequestRef.current = null
      setScrollListTo(null)
    })
  }, [errorListId, hasList, list, loadedListId, loading, musicListRef, ready, restored, scrollRequestId, selectedListId])
}
