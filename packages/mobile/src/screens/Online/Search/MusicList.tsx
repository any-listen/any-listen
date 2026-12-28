import { memo, useCallback, useMemo } from 'react'

import MusicList, { type ListInfo } from '@/components/common/MusicList'
import { useOnlinePage, useOnlineQueryText } from '@/viewModules/resource/online/reactive'
import type { OnlineSource } from '@/viewModules/resource/online/shared'
import { selectOnlinePage } from '@/viewModules/resource/online/store/action'
import { buildRequestKey, search } from '@/viewModules/resource/search/music/actions'

import { useOnlineContentInsets } from '../components/Header'
import Pagination from '../components/Pagination'
import { useOnlineQuery } from '../hooks/useOnlineQuery'

const SEARCH_MUSIC_LIMIT = 20
const EMPTY_LIST: AnyListen.Music.MusicInfoOnline[] = []

interface SearchMusicListProps {
  source: OnlineSource
}

const SearchMusicList = memo(({ source }: SearchMusicListProps) => {
  const contentInsets = useOnlineContentInsets()
  const query = useOnlineQueryText()
  const page = useOnlinePage()
  const text = query.trim()
  const requestKey = text ? buildRequestKey(source.extensionId, source.id, page, SEARCH_MUSIC_LIMIT, text) : null
  const load = useCallback(
    async () => search(source.extensionId, source.id, text, '', page, SEARCH_MUSIC_LIMIT).promise,
    [page, source.extensionId, source.id, text]
  )
  const { data, loading, error, reload } = useOnlineQuery(requestKey, load, true)

  const list = data?.list ?? EMPTY_LIST
  const total = data?.total ?? 0
  const responseLimit = data?.limit ?? SEARCH_MUSIC_LIMIT

  const listInfo = useMemo<ListInfo>(
    () => ({
      id: requestKey ?? 'search',
      name: 'search',
      type: 'online',
      count: total,
      listMeta: {
        extensionId: source.extensionId,
        source: source.id,
      },
    }),
    [requestKey, source.extensionId, source.id, total]
  )

  const footer = useMemo(
    () => <Pagination count={total} limit={responseLimit} page={page} onChange={selectOnlinePage} />,
    [page, responseLimit, total]
  )

  return (
    <MusicList
      list={list}
      listinfo={listInfo}
      loading={loading}
      error={error}
      source="search"
      miniheader
      showStickyHeader={false}
      floatingPaddingTop={contentInsets.top}
      floatingPaddingBottom={contentInsets.bottom}
      onreload={reload}
      footer={footer}
    />
  )
})

SearchMusicList.displayName = 'OnlineSearchMusicList'

export default SearchMusicList
