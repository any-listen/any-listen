import { navigate } from '@/navigation/navigate'
import { PLAY_DETAIL_SCREEN } from '@/navigation/screenNames'
import { scrollListTo } from '@/viewModules/page/store/action'
import { playerState } from '@/viewModules/player/store/state'

export const openPlayDetail = () => {
  navigate(PLAY_DETAIL_SCREEN)
}

export const locatePlayingMusic = () => {
  const musicInfo = playerState.playMusicInfo
  if (!musicInfo) return
  scrollListTo(musicInfo.listId, 'local', musicInfo.musicInfo)
}
