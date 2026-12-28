import { memo } from 'react'

import { useOnlineSourceList } from '@/viewModules/resource/online/reactive'

import OnlineSourceLayout from '../components/SourceLayout'
import { useActiveOnlineSource } from '../hooks/useActiveOnlineSource'
import TopSongsList from './List'

const TopSongsView = memo(() => {
  const sources = useOnlineSourceList('topSongs')
  const activeSource = useActiveOnlineSource(sources)

  return (
    <OnlineSourceLayout sources={sources} activeSource={activeSource}>
      {activeSource ? <TopSongsList source={activeSource} /> : null}
    </OnlineSourceLayout>
  )
})

TopSongsView.displayName = 'OnlineTopSongsView'

export default TopSongsView
