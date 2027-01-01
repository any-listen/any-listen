import { formatPlayTime2, getRandom } from '@any-listen/common/common'

import { logs } from '@/modules/logs'
import { clearBackgroundTimeout, setBackgroundTimeout } from '@/shared/nativeModules/utils'
import { commandEvent } from '@/viewModules/command/event'
import { updateListMusic } from '@/viewModules/musicLibrary/store/actions'
import { settingState } from '@/viewModules/setting/store/state'

import { getTimes, onTimeupdate, setCurrentTime } from '../player'
import { onPlayerCreated } from '../shared'
import { setMaxPlayTime, setNowPlayTime, skipNext } from '../store/actions'
import { setBufferTime } from '../store/commit'
import { playerEvent } from '../store/event'
import { playerState } from '../store/state'

// const delaySavePlayInfo = throttle(savePlayInfo, 2000)

let restorePlayTime = 0
const mediaBuffer: {
  timeout: string | null
  playTime: number
} = {
  timeout: null,
  playTime: 0,
}

// const updateMusicInfo = useCommit('list', 'updateMusicInfo')
const seekTo = (time: number) => {
  setNowPlayTime(time)
  setCurrentTime(time)
}

const startBuffering = () => {
  console.log('start t')
  if (mediaBuffer.timeout) return
  mediaBuffer.timeout = setBackgroundTimeout(async () => {
    mediaBuffer.timeout = null
    if (!playerState.playing) return
    const currentTime = (await getTimes()).currentTime

    mediaBuffer.playTime ||= currentTime
    let skipTime = currentTime + getRandom(3, 6)
    if (skipTime > playerState.progress.maxPlayTime) skipTime = (playerState.progress.maxPlayTime - currentTime) / 2
    if (skipTime - mediaBuffer.playTime < 1 || playerState.progress.maxPlayTime - skipTime < 1) {
      mediaBuffer.playTime = 0
      if (settingState.setting['player.autoSkipOnError']) {
        console.warn('buffering end')
        void skipNext(true)
      }
      return
    }
    startBuffering()
    setCurrentTime(skipTime)
    console.log(mediaBuffer.playTime)
    console.log(currentTime)
  }, 3000)
}
const clearBufferTimeout = () => {
  console.log('clear t')
  if (!mediaBuffer.timeout) return
  clearBackgroundTimeout(mediaBuffer.timeout)
  mediaBuffer.timeout = null
  mediaBuffer.playTime = 0
}
const setProgress = (time: number, maxTime?: number) => {
  if (!playerState.musicInfo.id) return
  console.log('setProgress', time, maxTime)
  restorePlayTime = time
  if (mediaBuffer.playTime) {
    clearBufferTimeout()
    mediaBuffer.playTime = time
    startBuffering()
  }
  if (maxTime != null) setMaxPlayTime(maxTime)
  seekTo(time)
}

export const initProgress = () => {
  onPlayerCreated(() => {
    playerEvent.on('pause', () => {
      clearBufferTimeout()
    })

    playerEvent.on('stop', () => {
      clearBufferTimeout()
      seekTo(0)
    })

    playerEvent.on('error', async () => {
      // eslint-disable-next-line require-atomic-updates
      restorePlayTime ||= (await getTimes()).currentTime // 记录出错的播放时间
      logs.App.logcat.warn('play error: ', restorePlayTime)
      console.log('handleError')
    })

    commandEvent.register('seekForward', async (time) => {
      const seekOffset = time ?? 5
      setProgress(Math.min(playerState.progress.nowPlayTime + seekOffset, playerState.progress.maxPlayTime))
    })

    commandEvent.register('seekBackward', async (time) => {
      const seekOffset = time ?? 5
      setProgress(Math.max(playerState.progress.nowPlayTime - seekOffset, 0))
    })

    playerEvent.on('setProgress', setProgress)

    playerEvent.on('playerPlaying', async () => {
      console.log('handlePlaying', mediaBuffer.playTime, restorePlayTime)
      const times = await getTimes()
      setMaxPlayTime(times.duration)
      if (playerState.playMusicInfo && !playerState.playMusicInfo.musicInfo.interval) {
        void updateListMusic(playerState.playMusicInfo.listId, {
          ...playerState.playMusicInfo.musicInfo,
          interval: formatPlayTime2(playerState.progress.maxPlayTime),
        })
      }
      clearBufferTimeout()
      if (mediaBuffer.playTime) {
        let playTime = mediaBuffer.playTime
        mediaBuffer.playTime = 0
        setCurrentTime(playTime)
      } else if (restorePlayTime) {
        setCurrentTime(restorePlayTime)
        restorePlayTime = 0
      }
    })

    playerEvent.on('playerWaiting', () => {
      startBuffering()
    })

    playerEvent.on('playerEmptied', () => {
      mediaBuffer.playTime = 0
      clearBufferTimeout()
    })

    playerEvent.on('musicChanged', () => {
      // restorePlayTime = playProgress.nowPlayTime
      seekTo((restorePlayTime = playerState.progress.nowPlayTime))
      // setMaxplayTime(playProgress.maxPlayTime)
      clearBufferTimeout()
    })
    // let documentHidden = getDocumentHidden()

    // playerEvent.on('progressChanged', (progress, old) => {
    //   if (documentHidden) return
    //   if (Math.abs(progress.progress - old.progress) > 0.01) {
    //     console.log('activePlayProgressTransition')
    //     playerEvent.activePlayProgressTransition()
    //   }
    // })

    onTimeupdate((times) => {
      setNowPlayTime(times.currentTime)
      setBufferTime(times.buffered)
    })

    // let currentPlayProgress = 0

    // onVisibilityChange((hidden) => {
    //   documentHidden = hidden
    //   if (documentHidden) {
    //     currentPlayProgress = playerState.progress.progress
    //   } else if (Math.abs(playerState.progress.progress - currentPlayProgress) > 0.01) {
    //     playerEvent.activePlayProgressTransition()
    //   }
    // })
  })
}
