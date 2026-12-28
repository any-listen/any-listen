import { appState } from '@/app'
import { i18n } from '@/i18n'
import { clearBackgroundTimeout, setBackgroundTimeout } from '@/shared/nativeModules/utils'
import { settingState } from '@/viewModules/setting/store/state'

import { onPlayerCreated } from '../shared'
import { setMusicUrl, setStatusText, skipNext } from '../store/actions'
import { playerEvent } from '../store/event'
import { playerState } from '../store/state'

let retryNum = 0
let prevTimeoutId: string | null = null

let loadingTimeout: string | null = null
let delayNextTimeout: string | null = null

const startLoadingTimeout = () => {
  // console.log('start load timeout')
  clearLoadingTimeout()
  loadingTimeout = setBackgroundTimeout(() => {
    if (!playerState.playing) {
      prevTimeoutId = null
      // setStatusText('')
      return
    }

    // 如果加载超时，则尝试刷新URL
    if (prevTimeoutId == playerState.musicInfo.id) {
      prevTimeoutId = null
      void skipNext(true)
    } else {
      prevTimeoutId = playerState.musicInfo.id
      // TODO
      if (playerState.playMusicInfo) setMusicUrl(playerState.playMusicInfo.musicInfo, true)
    }
  }, 25000)
}
const clearLoadingTimeout = () => {
  if (!loadingTimeout) return
  // console.log('clear load timeout')
  clearBackgroundTimeout(loadingTimeout)
  loadingTimeout = null
}

const clearDelayNextTimeout = () => {
  // console.log(this.delayNextTimeout)
  if (!delayNextTimeout) return
  clearBackgroundTimeout(delayNextTimeout)
  delayNextTimeout = null
}
const addDelayNextTimeout = () => {
  clearDelayNextTimeout()
  delayNextTimeout = setBackgroundTimeout(() => {
    if (!playerState.playing) {
      // setStatusText('')
      return
    }
    void skipNext(true)
  }, 5000)
}

// const handleLoadeddata = () => {
//   if (!playerState.playing) return
//   setStatusText(i18n.t('player__loading'))
// }

const handlePlaying = () => {
  setStatusText(i18n.t('player__playing'))
  clearLoadingTimeout()
}

const handleEmpied = () => {
  clearDelayNextTimeout()
  clearLoadingTimeout()
}

const handleWating = () => {
  if (!playerState.playing) return
  setStatusText(i18n.t('player__buffering'))
}

const handleError = (errCode?: string) => {
  let code = 0
  switch (errCode) {
    // case 'ERROR_CODE_IO_NETWORK_CONNECTION_FAILED':
    // case 'ERROR_CODE_IO_NETWORK_CONNECTION_TIMEOUT':
    //   console.log('网络连接失败或超时', code, message)
    //   break

    // case 'ERROR_CODE_IO_BAD_HTTP_STATUS':
    // case 'ERROR_CODE_IO_INVALID_HTTP_CONTENT_TYPE':
    //   console.log('服务器或资源响应异常', code, message)
    //   break

    case 'ERROR_CODE_DECODER_INIT_FAILED':
    case 'ERROR_CODE_DECODING_FAILED':
    case 'ERROR_CODE_DECODING_FORMAT_UNSUPPORTED':
    case 'ERROR_CODE_AUDIO_TRACK_INIT_FAILED':
    case 'ERROR_CODE_AUDIO_TRACK_WRITE_FAILED':
      // console.log('解码或音频输出异常', code, message)
      code = 1
      break

    default:
      // console.log('其他播放错误，需要进一步排查', code, message)
      break
  }
  if (!playerState.musicInfo.id) return
  clearLoadingTimeout()
  if (!playerState.playing) return
  // if (!isEmpty()) stop()
  if (playerState.playMusicInfo && code !== 1 && retryNum < 2) {
    // 若音频URL无效则尝试刷新2次URL
    // console.log(this.retryNum)
    retryNum++
    setMusicUrl(playerState.playMusicInfo.musicInfo, true)
    setStatusText(i18n.t('player__refresh_url'))
    return
  }

  if (settingState.setting['player.autoSkipOnError']) {
    if (appState.appActive) {
      setStatusText(i18n.t('player__error'))
      queueMicrotask(addDelayNextTimeout)
    } else {
      console.warn('error skip to next')
      void skipNext(true)
    }
  }
}

const handleSetPlayInfo = () => {
  retryNum = 0
  prevTimeoutId = null
  clearDelayNextTimeout()
  clearLoadingTimeout()
}

export const initPlayErrorHandler = () => {
  onPlayerCreated(() => {
    // const handlePlayedStop = () => {
    //   clearDelayNextTimeout()
    //   clearLoadingTimeout()
    // }

    playerEvent.on('playerLoadstart', () => {
      if (!playerState.playing) return
      if (settingState.setting['player.autoSkipOnError']) startLoadingTimeout()
      setStatusText(i18n.t('player__loading'))
    })

    // playerEvent.on('playerLoadeddata', handleLoadeddata)
    playerEvent.on('playerPlaying', handlePlaying)
    playerEvent.on('playerWaiting', handleWating)
    playerEvent.on('playerEmptied', handleEmpied)
    playerEvent.on('playerError', handleError)
    playerEvent.on('musicChanged', handleSetPlayInfo)
  })
}
