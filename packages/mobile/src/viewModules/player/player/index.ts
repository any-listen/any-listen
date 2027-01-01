import {
  setOptions,
  startService,
  setMediaSession,
  type Metadata,
  setCurrentTime as setPlayerCurrentTime,
  getTimes as getPlayerTimes,
  setResource as setPlayerResource,
  stopService as stopPlayerService,
  stop as stopPlayer,
  addEventListener,
  pause,
  getState,
} from '@any-listen/react-native-player'

import { appEvent, appState } from '@/app'
import { proxyServerState } from '@/modules/proxyServer'
import { clearBackgroundInterval, setBackgroundInterval } from '@/shared/nativeModules/utils'
import { buildUrl } from '@/shared/tools'

import { playerState } from '../store/state'

export const setupPlayer = async () => {
  await setOptions({
    autoPlay: true,
    audioOffload: appState.appSetting['player.enableAudioOffload'],
    handleAudioFocus: appState.appSetting['player.handleAudioFocus'],
    maxCacheSize: appState.appSetting['player.cacheSize'],
    playbackRate: appState.appSetting['player.playbackRate'],
    volume: appState.appSetting['player.volume'],
    mute: appState.appSetting['player.isMute'],
  })
  await startService()
}

export const setMediaInfo = async (metadata: Metadata | null) => {
  await setMediaSession(metadata)
}

export const setCurrentTime = (time: number) => {
  void setPlayerCurrentTime(time * 1000)
}
export const getTimes = async () => {
  const times = await getPlayerTimes()
  return {
    currentTime: times.position / 1000,
    duration: times.duration / 1000,
    buffered: times.buffered / 1000,
  }
}
export const setPreservesPitch = (preservesPitch: boolean) => {}

let activeTimeout: number | null = null
let inactiveTimeout: string | null = null
const clearTimeouts = () => {
  if (activeTimeout) {
    clearInterval(activeTimeout)
    activeTimeout = null
  }
  if (inactiveTimeout) {
    clearBackgroundInterval(inactiveTimeout)
    inactiveTimeout = null
  }
}
const runTimeupdate = (active: boolean, callback: (times: Awaited<ReturnType<typeof getTimes>>) => void) => {
  clearTimeouts()
  if (!playerState.playerPlaying) return
  const triggerTimeupdate = () => {
    void getTimes().then(callback)
  }
  // triggerTimeupdate()
  if (active) {
    activeTimeout = setInterval(triggerTimeupdate, 250)
  } else {
    inactiveTimeout = setBackgroundInterval(triggerTimeupdate, 1500)
  }
}
export const onTimeupdate = (callback: (times: Awaited<ReturnType<typeof getTimes>>) => void) => {
  const unsub = appEvent.on('active_change', (active) => {
    runTimeupdate(active, callback)
  })
  const unsub2 = addEventListener('playerState', () => {
    queueMicrotask(() => runTimeupdate(appState.appActive, callback))
  })
  runTimeupdate(appState.appActive, callback)
  return () => {
    clearTimeouts()
    unsub()
    unsub2()
  }
}

let preResourceUrl: string | null = null
export const getSrc = () => {
  return preResourceUrl
}

export const isEmpty = async () => {
  return !preResourceUrl || (await getState().catch(() => 'none')) === 'none'
}
export const setResource = async (url: string | null) => {
  if (!url) {
    preResourceUrl = null
    try {
      await pause()
      await setPlayerCurrentTime(0)
    } catch (err) {
      console.warn('Failed to pause player:', err)
    }
    return
  }
  url = buildUrl(url, proxyServerState.host)
  console.log('setResource url', url)
  preResourceUrl = url
  try {
    await setPlayerResource(url)
  } catch (err) {
    console.warn('Failed to set resource:', err)
  }
  // await play()
}
export const stopService = async () => {
  preResourceUrl = null
  await stopPlayerService()
}
export const stop = async () => {
  preResourceUrl = null
  await stopPlayer()
}

export {
  setPlaybackRate,
  setVolume,
  setMute,
  play,
  pause,
  addEventListener,
  preload,
  setOptions,
  type Metadata,
  type PlayerActionEvent,
  type Options,
} from '@any-listen/react-native-player'
