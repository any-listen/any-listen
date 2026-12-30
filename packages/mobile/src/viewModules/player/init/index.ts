// import { createAudio } from '@/plugins/player'

// import usePlayStatus from './usePlayStatus'
import { initMediaSessionInfo } from './mediaSessionInfo'
import { initPlaybackRate } from './playbackRate'
import { initPlaybackSetting } from './playbackSetting'
import { initPlayCmdAction } from './playCmdAction'
import { initPlayerAction } from './playerAction'
import { initPlayerEvent } from './playerEvent'
import { initPlayErrorHandler } from './playErrorHandler'
import { initPlayStatus } from './playStatus'
import { initPreloadNextMusic } from './preloadNextMusic'
import { initProgress } from './progress'
import { initVolume } from './volume'
import { initWatchList } from './watchList'

export const initPlayer = () => {
  // createAudio()

  initPlayerEvent()
  initPlayerAction()
  initMediaSessionInfo()
  initPlayErrorHandler()
  initPlayStatus()
  initPlayCmdAction()
  initVolume()
  initPlaybackRate()
  initProgress()
  initPreloadNextMusic()
  initWatchList()
  initPlaybackSetting()

  // const initPlayStatus1 = usePlayStatus()

  // return () => {
  //   void initPlayStatus1()
  // }
}
