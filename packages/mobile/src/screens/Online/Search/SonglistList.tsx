import { memo, useCallback } from 'react'

import { useOnlinePage, useOnlineQueryText } from '@/viewModules/resource/online/reactive'
import type { OnlineSource } from '@/viewModules/resource/online/shared'
import { search as searchSonglist } from '@/viewModules/resource/search/songlist/actions'

import SonglistListView from '../components/SonglistListView'
import { useOnlineQuery } from '../hooks/useOnlineQuery'

const SEARCH_SONGLIST_LIMIT = 20
const EMPTY_LIST: AnyListen.Resource.SongListItem[] = []

interface SearchSonglistListProps {
  source: OnlineSource
}

const SearchSonglistList = memo(({ source }: SearchSonglistListProps) => {
  const query = useOnlineQueryText()
  const page = useOnlinePage()
  const text = query.trim()
  const requestKey = text
    ? JSON.stringify({
        kind: 'songlistSearch',
        extId: source.extensionId,
        source: source.id,
        page,
        limit: SEARCH_SONGLIST_LIMIT,
        text,
      })
    : null
  const load = useCallback(
    async () => searchSonglist(source.extensionId, source.id, text, page, SEARCH_SONGLIST_LIMIT).promise,
    [page, source.extensionId, source.id, text]
  )
  const { data, loading, error, reload } = useOnlineQuery(requestKey, load, true)

  const total = data?.total ?? 0
  const responsePage = page
  const responseLimit = data?.limit ?? SEARCH_SONGLIST_LIMIT

  return (
    <SonglistListView
      list={data?.list ?? EMPTY_LIST}
      sourceId={source.sId}
      loading={loading}
      error={error}
      total={total}
      page={responsePage}
      limit={responseLimit}
      onReload={reload}
    />
  )
})

SearchSonglistList.displayName = 'OnlineSearchSonglistList'

export default SearchSonglistList
