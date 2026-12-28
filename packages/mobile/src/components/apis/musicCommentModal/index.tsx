import { showPortal } from '@/components/base/Portal'

import MusicCommentModal from './App'

export const showMusicCommentModal = (
  musicInfo: AnyListen.Music.MusicInfo,
  onRefresh?: () => AnyListen.Music.MusicInfo | null
) => {
  return showPortal((close) => <MusicCommentModal musicInfo={musicInfo} onRefresh={onRefresh} onClose={close} />)
}
