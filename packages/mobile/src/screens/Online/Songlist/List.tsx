import { memo, useCallback } from 'react'

import { useOnlinePage } from '@/viewModules/resource/online/reactive'
import type { OnlineSource } from '@/viewModules/resource/online/shared'
import { getData } from '@/viewModules/resource/songlist/list/actions'

import SonglistListView from '../components/SonglistListView'
import { useOnlineQuery } from '../hooks/useOnlineQuery'

const SONGLIST_LIMIT = 30
const EMPTY_LIST: AnyListen.Resource.SongListItem[] = []

interface SonglistListProps {
  source: OnlineSource
  tag: string
  sort: string
  ready: boolean
}

const SonglistList = memo(({ source, tag, sort, ready }: SonglistListProps) => {
  const page = useOnlinePage()
  const requestKey = ready
    ? JSON.stringify({
        extId: source.extensionId,
        source: source.id,
        tag,
        sort,
        page,
        limit: SONGLIST_LIMIT,
      })
    : null
  const load = useCallback(
    async () => getData(source.extensionId, source.id, tag, sort, page, SONGLIST_LIMIT).promise,
    [page, sort, source.extensionId, source.id, tag]
  )
  const { data, loading, error, reload } = useOnlineQuery(requestKey, load, true)

  return (
    <SonglistListView
      list={data?.list ?? EMPTY_LIST}
      sourceId={source.sId}
      loading={!ready || loading}
      error={error}
      total={data?.total ?? 0}
      page={page}
      limit={data?.limit ?? SONGLIST_LIMIT}
      onReload={reload}
    />
  )
})

SonglistList.displayName = 'OnlineSonglistList'

export default SonglistList
