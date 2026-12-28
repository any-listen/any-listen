import { memo } from 'react'

import OnlineSourceLayout from '../components/SourceLayout'
import { useSonglistFiltersContext } from './context'
import SonglistList from './List'

const SonglistView = memo(() => {
  const { sources, activeSource, activeTag, activeSort, sortsSettled } = useSonglistFiltersContext()

  return (
    <OnlineSourceLayout sources={sources} activeSource={activeSource}>
      {activeSource ? <SonglistList source={activeSource} tag={activeTag} sort={activeSort} ready={sortsSettled} /> : null}
    </OnlineSourceLayout>
  )
})

SonglistView.displayName = 'OnlineSonglistView'

export default SonglistView
