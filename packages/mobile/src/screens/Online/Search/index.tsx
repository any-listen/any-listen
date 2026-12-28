import { memo } from 'react'

import { useOnlineSearchSourceList } from '@/viewModules/resource/online/reactive'
import type { OnlineSource } from '@/viewModules/resource/online/shared'

import OnlineSourceLayout from '../components/SourceLayout'
import { useActiveOnlineSource } from '../hooks/useActiveOnlineSource'
import { useOnlineActiveSearchType } from '../hooks/useOnlineActiveSearchType'
import SearchMusicList from './MusicList'
import SearchSonglistList from './SonglistList'

const EMPTY_SOURCES: OnlineSource[] = []

const SearchView = memo(() => {
  const { activeType } = useOnlineActiveSearchType()
  const sources = useOnlineSearchSourceList(activeType ?? 'music')
  const activeSource = useActiveOnlineSource(sources)
  const showSourceList = activeType === 'music' || activeType === 'songlist'

  const content =
    activeType === 'music' && activeSource ? (
      <SearchMusicList source={activeSource} />
    ) : activeType === 'songlist' && activeSource ? (
      <SearchSonglistList source={activeSource} />
    ) : null

  return (
    <OnlineSourceLayout
      sources={showSourceList ? sources : EMPTY_SOURCES}
      activeSource={showSourceList ? activeSource : undefined}
    >
      {content}
    </OnlineSourceLayout>
  )
})

SearchView.displayName = 'OnlineSearchView'

export default SearchView
