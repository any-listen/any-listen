import { useMemo } from 'react'

import { useReady } from '@/app/hooks'
import { useResourceList } from '@/viewModules/extension/reactive'
import { useListCover } from '@/viewModules/musicLibrary/reactive'

import { buildActiveListInfo } from './shared'
import { useLibraryListData } from './useLibraryListData'
import { useLibraryScrollTo } from './useLibraryScrollTo'
import { useLibrarySelectedList } from './useLibrarySelectedList'

export const useLibraryList = () => {
  const ready = useReady()
  const { selectedListId, selectedListInfo, restored, hasList } = useLibrarySelectedList()
  const resourceList = useResourceList()
  const { list, loading, error, loadedListId, errorListId, firstLoadDone, reload, musicListRef, handleScroll } =
    useLibraryListData(ready, restored, selectedListId)

  const listCover = useListCover(selectedListInfo)
  const listInfo = useMemo(
    () => buildActiveListInfo(resourceList, selectedListInfo, listCover),
    [listCover, resourceList, selectedListInfo]
  )

  useLibraryScrollTo({
    ready,
    restored,
    selectedListId,
    list,
    loading,
    loadedListId,
    errorListId,
    hasList,
    musicListRef,
  })

  return {
    listInfo,
    list,
    loading,
    error,
    firstLoadDone,
    reload,
    musicListRef,
    handleScroll,
  }
}
