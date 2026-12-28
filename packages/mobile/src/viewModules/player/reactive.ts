import { formatPlayTime2 } from '@any-listen/common/utils'
import { useCallback, useSyncExternalStore } from 'react'

import { playerEvent } from './store/event'
import { playerState } from './store/state'

const subscribeMusicInfoChanged = (callback: () => void) => playerEvent.on('musicInfoChanged', callback)
const getMusicInfoSnapshot = () => playerState.musicInfo
export const useMusicInfo = () => useSyncExternalStore(subscribeMusicInfoChanged, getMusicInfoSnapshot)
const getMusicIdSnapshot = () => playerState.musicInfo.id
export const useMusicId = () => useSyncExternalStore(subscribeMusicInfoChanged, getMusicIdSnapshot)
const getMusicPicSnapshot = () => playerState.musicInfo.pic
export const useMusicPic = () => useSyncExternalStore(subscribeMusicInfoChanged, getMusicPicSnapshot)
const getMusicNameSnapshot = () => playerState.musicInfo.name
export const useMusicName = () => useSyncExternalStore(subscribeMusicInfoChanged, getMusicNameSnapshot)
const getMusicSingerSnapshot = () => playerState.musicInfo.singer
export const useMusicSinger = () => useSyncExternalStore(subscribeMusicInfoChanged, getMusicSingerSnapshot)
const getMusicCollectSnapshot = () => playerState.musicInfo.collect
export const useMusicCollect = () => useSyncExternalStore(subscribeMusicInfoChanged, getMusicCollectSnapshot)

const subscribePicLoadStatusChanged = (callback: () => void) => playerEvent.on('picLoadStatusChanged', callback)
const getPicLoadStatusSnapshot = () => playerState.picLoadStatus
export const usePicLoadStatus = () => useSyncExternalStore(subscribePicLoadStatusChanged, getPicLoadStatusSnapshot)

const subscribePlayMusicInfoChanged = (callback: () => void) => playerEvent.on('playMusicInfoChanged', callback)
const getPlayMusicInfoSnapshot = () => playerState.playMusicInfo
export const usePlayMusicInfo = () => useSyncExternalStore(subscribePlayMusicInfoChanged, getPlayMusicInfoSnapshot)

const getHasPlayMusicInfo = () => playerState.playMusicInfo != null
export const useHasPlayMusicInfo = () => useSyncExternalStore(subscribePlayMusicInfoChanged, getHasPlayMusicInfo)

const subscribePlayInfoChanged = (callback: () => void) => playerEvent.on('playInfoChanged', callback)
export const getPlayIndex = () => playerState.playInfo.index
export const usePlayIndex = () => useSyncExternalStore(subscribePlayInfoChanged, getPlayIndex)
export const useIsCurrentPlayIndex = (index: number) => {
  const getSnapshot = useCallback(() => getPlayIndex() === index, [index])
  return useSyncExternalStore(subscribePlayInfoChanged, getSnapshot)
}
const getPlayInfoSnapshot = () => playerState.playInfo
export const usePlayInfo = () => useSyncExternalStore(subscribePlayInfoChanged, getPlayInfoSnapshot)

const subscribeStatusTextChanged = (callback: () => void) => playerEvent.on('statusTextChanged', callback)
const getStatusTextSnapshot = () => playerState.statusText
export const useStatusText = () => useSyncExternalStore(subscribeStatusTextChanged, getStatusTextSnapshot)

const subscribePlayStatusChanged = (callback: () => void) => playerEvent.on('playStatusChanged', callback)
const getPlayingSnapshot = () => playerState.playing
export const usePlaying = () => useSyncExternalStore(subscribePlayStatusChanged, getPlayingSnapshot)

const subscribePlayerPlayStatusChanged = (callback: () => void) => playerEvent.on('playerPlayStatusChanged', callback)
const getPlayerPlayingSnapshot = () => playerState.playerPlaying
export const usePlayerPlaying = () => useSyncExternalStore(subscribePlayerPlayStatusChanged, getPlayerPlayingSnapshot)

const subscribeProgressChanged = (callback: () => void) => playerEvent.on('progressChanged', callback)
const getProgressSnapshot = () => playerState.progress
export const useProgress = () => useSyncExternalStore(subscribeProgressChanged, getProgressSnapshot)

const subscribeDurationChanged = (callback: () => void) => playerEvent.on('durationChanged', callback)
let durationSnapshot: { label: string; duration: number } | null = null
let durationLabel: string | null = null
let durationValue = 0
const getDurationSnapshot = () => {
  const { maxPlayTimeStr: label, maxPlayTime: duration } = playerState.progress
  if (durationSnapshot && durationLabel === label && durationValue === duration) return durationSnapshot
  durationLabel = label
  durationValue = duration
  durationSnapshot = { label, duration }
  return durationSnapshot
}
export const useDuration = () => {
  return useSyncExternalStore(subscribeDurationChanged, getDurationSnapshot)
}

const getNowPlayTimeStrSnapshot = () => playerState.progress.nowPlayTimeStr
export const useNowPlayTimeStr = () => useSyncExternalStore(subscribeProgressChanged, getNowPlayTimeStrSnapshot)

const subscribeRemainingTimeChanged = (callback: () => void) => {
  const offProgress = playerEvent.on('progressChanged', callback)
  const offDuration = playerEvent.on('durationChanged', callback)
  return () => {
    offProgress()
    offDuration()
  }
}
const getRemainingTimeStrSnapshot = () => {
  const { maxPlayTime, nowPlayTime } = playerState.progress
  return formatPlayTime2(Math.max(0, maxPlayTime - nowPlayTime))
}
export const useRemainingTimeStr = () => useSyncExternalStore(subscribeRemainingTimeChanged, getRemainingTimeStrSnapshot)

const subscribeBufferTimeChanged = (callback: () => void) => playerEvent.on('bufferTimeChanged', callback)
const getBufferedSnapshot = () => playerState.bufferTime
export const useBuffered = () => useSyncExternalStore(subscribeBufferTimeChanged, getBufferedSnapshot)

const subscribePlayListChanged = (callback: () => void) => playerEvent.on('playListChanged', callback)
const getPlayListSnapshot = () => playerState.playList
export const usePlayList = () => useSyncExternalStore(subscribePlayListChanged, getPlayListSnapshot)

const subscribeVolumeChanged = (callback: () => void) => playerEvent.on('volumeChanged', callback)
const getVolumeSnapshot = () => playerState.volume
export const useVolume = () => useSyncExternalStore(subscribeVolumeChanged, getVolumeSnapshot)

const subscribeVolumeMuteChanged = (callback: () => void) => playerEvent.on('volumeMuteChanged', callback)
const getVolumeMuteSnapshot = () => playerState.volumeMute
export const useVolumeMute = () => useSyncExternalStore(subscribeVolumeMuteChanged, getVolumeMuteSnapshot)

const subscribePlaybackRateUpdated = (callback: () => void) => playerEvent.on('playbackRateUpdated', callback)
const getPlaybackRateSnapshot = () => playerState.playbackRate
export const usePlaybackRate = () => useSyncExternalStore(subscribePlaybackRateUpdated, getPlaybackRateSnapshot)
