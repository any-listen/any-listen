import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { PADDING_HORIZONTAL, PADDING_VERTICAL } from '@/shared/constants'
import { useCommentSources } from '@/viewModules/resource/musicComment/reactive'

import Header from './components/Header'
import Main from './components/Main'
import { useCommentSource } from './hooks/useCommentSource'

export interface MusicCommentProps {
  musicInfo: AnyListen.Music.MusicInfo
  refreshToken: number
  onRefresh: () => void
}

const MusicComment = memo(({ musicInfo, refreshToken, onRefresh }: MusicCommentProps) => {
  const styles = useStyles()
  const sources = useCommentSources()
  const [source, setSource] = useCommentSource(musicInfo, sources)

  return (
    <View style={styles.comment}>
      <Header source={source} sources={sources} onSourceChange={setSource} onRefresh={onRefresh} />
      <Main musicInfo={musicInfo} source={source} refreshToken={refreshToken} />
    </View>
  )
})

MusicComment.displayName = 'MusicComment'

export default MusicComment

const useStyles = createStyleHook({
  comment: {
    flex: 1,
    minHeight: 0,
    paddingHorizontal: PADDING_HORIZONTAL,
    paddingBottom: PADDING_VERTICAL,
  },
})
