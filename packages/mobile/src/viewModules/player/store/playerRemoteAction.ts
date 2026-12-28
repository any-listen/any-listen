import { createCache } from '@any-listen/common/cache'

import { appState } from '@/app'
import { getMusicPic as getMusicPicFromRemote, getMusicUrl as getMusicUrlFromRemote } from '@/modules/music'
import { playerEvent as playerServiceEvent } from '@/modules/player/service/event'
import { proxyServerState } from '@/modules/proxyServer'
import { clearBackgroundTimeout, setBackgroundTimeout } from '@/shared/nativeModules/utils'
import { checkPicUrl } from '@/shared/tools'
import { extensionEvent } from '@/viewModules/extension/store/event'
import { updateListMusic } from '@/viewModules/musicLibrary/store/actions'
import { musicLibraryEvent } from '@/viewModules/musicLibrary/store/event'

import * as commit from './commit'
import { playerEvent } from './event'
import {
  dislikeMusic,
  pause,
  play,
  playId,
  seekTo,
  setCollectStatus,
  setLyricOffset,
  setPlaybackRate,
  setVolume,
  setVolumeMute,
  skipNext,
  skipPrev,
  stop,
  togglePlay,
} from './playerActions'
import { playerState } from './state'

export { getPlayInfo } from '@/modules/player'

export { getLyricInfo as getMusicLyric } from '@/modules/music'

const picCache = createCache<AnyListen.IPCMusic.MusicPicInfo>()
const picCacheQueue: string[] = []
const picRemoteGettingPromises = new Map<string, Promise<AnyListen.IPCMusic.MusicPicInfo>>()

interface GetMusicPicInfo extends AnyListen.IPCMusic.GetMusicPicInfo {
  listId?: string | null
  source?: AnyListen.Player.SourceType | null
}

const handleGetMusicPicFromRemote = async (info: AnyListen.IPCMusic.GetMusicPicInfo) => {
  const urlInfo = await getMusicPicFromRemote(info)
  if (urlInfo.isFromCache) {
    const isValid = await checkPicUrl(urlInfo.url, proxyServerState.host)
    if (!isValid && !info.isRefresh) {
      return handleGetMusicPicFromRemote({ ...info, isRefresh: true })
    }
  }

  return urlInfo
}

const handleGetMusicPic = async (info: GetMusicPicInfo) => {
  // console.trace('handleGetMusicPicFromRemote', info.musicInfo.name, info.isRefresh)
  if (picRemoteGettingPromises.has(info.musicInfo.id)) return picRemoteGettingPromises.get(info.musicInfo.id)!
  const promise = handleGetMusicPicFromRemote(info)
    .then((urlInfo) => {
      const isNotOtherDeviceLocal =
        info.source == 'local' && !(info.musicInfo.isLocal && info.musicInfo.meta.deviceId != appState.machineId)
      // console.log('urlInfo.url', urlInfo.url)
      if (info.musicInfo.meta.picUrl != urlInfo.url && isNotOtherDeviceLocal) {
        info.musicInfo.meta.picUrl = urlInfo.url
      }
      if (info.listId && isNotOtherDeviceLocal) {
        void updateListMusic(info.listId, info.musicInfo)
      }
      playerEvent.listMusicPicUpdated(info.musicInfo, info.listId, info.source)
      picCache.set(info.musicInfo.id, urlInfo)
      picCacheQueue.push(info.musicInfo.id)
      if (picCacheQueue.length > 100) {
        picCache.delete(picCacheQueue.shift()!)
      }
      return urlInfo
    })
    .finally(() => {
      picRemoteGettingPromises.delete(info.musicInfo.id)
    })
  picRemoteGettingPromises.set(info.musicInfo.id, promise)

  return promise
}
const getPicFromCache = (id: string) => {
  if (picCache.has(id)) {
    picCacheQueue.splice(picCacheQueue.indexOf(id), 1)
    picCacheQueue.push(id)
    return picCache.get(id)!
  }
  return null
}

export const getMusicPic = async (info: GetMusicPicInfo): Promise<AnyListen.IPCMusic.MusicPicInfo> => {
  if (!info.isRefresh) {
    const cache = getPicFromCache(info.musicInfo.id)
    if (cache) return cache

    if (info.musicInfo.meta.picUrl) {
      return {
        url: info.musicInfo.meta.picUrl,
        isFromCache: true,
      }
    }
  }
  return handleGetMusicPic(info)
}

// const runDelayPicTimeout = (info: AnyListen.IPCMusic.GetMusicPicInfo, onUrl: (url: string) => void, isCanceled: () => boolean, ) => {
//   let timeout: number | null = setTimeout(() => {
//     timeout = null
//     void handleGetMusicPicFromRemote(info).then((urlInfo) => {
//       picCache.set(info.musicInfo.id, urlInfo)
//       picCacheQueue.push(info.musicInfo.id)
//       if (picCacheQueue.length > 100) {
//         picCache.delete(picCacheQueue.shift()!)
//       }
//       if (isCanceled) return
//       onUrl(urlInfo.url)
//     })
//   }, 1000)
// }
const findUpdatedMusic = (
  listId: string | null | undefined,
  targetId: string,
  infos: Map<string, AnyListen.Music.MusicInfo[]>
) => {
  if (listId) {
    const list = infos.get(listId)
    if (list) {
      for (const m of list) {
        if (m.id === targetId) {
          return [m, null] as const
        }
      }
    }
  }
  for (const list of infos.values()) {
    for (const m of list) {
      if (m.id === targetId) {
        return [null, m] as const
      }
    }
  }
  return null
}
export const getMusicPicDelay = (info: GetMusicPicInfo, onUrl: (url: string) => void) => {
  if (!info.isRefresh) {
    const cache = getPicFromCache(info.musicInfo.id)
    if (cache) {
      onUrl(cache.url)
      return
    }
    if (info.musicInfo.meta.picUrl) {
      onUrl(info.musicInfo.meta.picUrl)
      return
    }
  }

  let isCanceled = false
  let lastPicUrl = info.musicInfo.meta.picUrl
  let failed = false
  const handleOnUrl = (url: string) => {
    failed = false
    if (unsubResListChanged) {
      unsubResListChanged()
      unsubResListChanged = null
    }
    lastPicUrl = url
    onUrl(url)
  }
  const unsub = musicLibraryEvent.on('listMusicUpdated', (infos) => {
    if (isCanceled) return
    let result = findUpdatedMusic(info.listId, info.musicInfo.id, infos)
    if (!result) return
    let targetMusic = result[0] || result[1]
    if (targetMusic.meta.picUrl) {
      if (targetMusic.meta.picUrl == lastPicUrl) return
      handleOnUrl(targetMusic.meta.picUrl)
    } else if (result[0] && targetMusic.meta.unparsed != info.musicInfo.meta.unparsed) {
      // Metadata has been parsed, fetch the pic again
      void handleGetMusicPic({ ...info, musicInfo: result[0] }).then((urlInfo) => {
        if (isCanceled) return
        handleOnUrl(urlInfo.url)
      })
    }
  })
  let unsubResListChanged = extensionEvent.on('resourceListUpdated', (list) => {
    if (isCanceled || !failed || (!list.resources.musicPic?.length && !list.resources.musicPicSearch?.length)) return
    void handleGetMusicPic(info)
      .then((urlInfo) => {
        if (isCanceled) return
        handleOnUrl(urlInfo.url)
      })
      .catch(() => {
        failed = true
      })
  }) as (() => void) | null
  if (info.musicInfo.meta.unparsed) {
    return () => {
      unsub()
      unsubResListChanged?.()
      isCanceled = true
    }
  }
  let timeout: string | null = setBackgroundTimeout(() => {
    timeout = null
    void handleGetMusicPic(info)
      .then((urlInfo) => {
        if (isCanceled) return
        handleOnUrl(urlInfo.url)
      })
      .catch(() => {
        failed = true
      })
  }, 1000)
  return () => {
    unsub()
    unsubResListChanged?.()
    isCanceled = true
    if (!timeout) return
    clearBackgroundTimeout(timeout)
  }
}

const getOtherSourcePromises = new Map<string, Promise<AnyListen.IPCMusic.MusicUrlInfo>>()
export const getMusicUrl = async (info: AnyListen.IPCMusic.GetMusicUrlInfo): Promise<AnyListen.IPCMusic.MusicUrlInfo> => {
  let key = `${info.musicInfo.id}_${info.quality}_${info.isRefresh}`

  if (getOtherSourcePromises.has(key)) return getOtherSourcePromises.get(key)!

  const promise = new Promise<AnyListen.IPCMusic.MusicUrlInfo>((resolve, reject) => {
    let timeout: null | string = setBackgroundTimeout(() => {
      timeout = null
      reject(new Error('find music timeout'))
    }, 30_000)
    getMusicUrlFromRemote(info)
      .then(resolve)
      .catch(reject)
      .finally(() => {
        if (timeout) clearBackgroundTimeout(timeout)
      })
  }).finally(() => {
    if (getOtherSourcePromises.has(key)) getOtherSourcePromises.delete(key)
  })
  getOtherSourcePromises.set(key, promise)
  return promise
}

/**
 * 覆盖历史播放列表
 * @param data
 */
export const setPlayHistoryList = async (data: AnyListen.IPCPlayer.PlayHistoryListActionSet) => {
  console.warn('setPlayHistoryList', data)
  commit.setPlayHistoryList(data)
  await playerServiceEvent.playHistoryListAction({ action: 'setList', data })
}

/**
 * 添加历史播放列表
 * @param data
 */
export const addPlayHistoryList = async (data: AnyListen.IPCPlayer.PlayHistoryListActionAdd) => {
  await playerServiceEvent.playHistoryListAction({ action: 'addList', data })
}

/**
 * 移除历史播放列表
 * @param data
 */
export const removePlayHistoryList = async (data: AnyListen.IPCPlayer.PlayHistoryListActionRemove) => {
  await playerServiceEvent.playHistoryListAction({ action: 'removeIdx', data })
}

const sendPlayerEvent = async (event: AnyListen.IPCPlayer.PlayerEvent) => {
  switch (event.action) {
    case 'musicChanged':
      playerServiceEvent.musicChanged(event.data.index, event.data.historyIndex, event.data.lastTrackId)
      break
    case 'musicInfoUpdated':
      playerServiceEvent.musicInfoUpdated(event.data)
      break
    case 'progress':
      playerServiceEvent.progress(event.data)
      break
    case 'playbackRate':
      playerServiceEvent.playbackRate(event.data)
      break
    case 'status':
      playerServiceEvent.status(event.data)
      break
    case 'statusText':
      playerServiceEvent.statusText(event.data)
      break
    case 'lyricText':
      playerServiceEvent.lyricText(event.data)
      break
    case 'picUpdated':
      playerServiceEvent.picUpdated(event.data)
      break
    case 'lyricUpdated':
      playerServiceEvent.lyricUpdated(event.data)
      break
    case 'lyricOffsetUpdated':
      playerServiceEvent.lyricOffsetUpdated(event.data)
      break
    case 'playInfoUpdated':
      playerServiceEvent.playInfoUpdated(event.data)
      break
    // default:
    //   // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-case-declarations
    //   let neverValue: never = pEvent
  }
  playerServiceEvent.playerEvent(event)
}
let unregistereds = new Set<() => void>()
export const registerLocalPlayerAction = () => {
  let preStatus: AnyListen.IPCPlayer.PlayerStatus = 'stopped'
  unregistereds.add(
    playerEvent.on('playerPlaying', () => {
      preStatus = 'playing'
      void sendPlayerEvent({ action: 'status', data: ['playing', playerState.playing] })
    })
  )
  unregistereds.add(
    playerEvent.on('playerPause', () => {
      preStatus = 'paused'
      void sendPlayerEvent({ action: 'status', data: ['paused', playerState.playing] })
    })
  )
  unregistereds.add(
    playerEvent.on('playerStop', () => {
      preStatus = 'stopped'
      void sendPlayerEvent({ action: 'status', data: ['stopped', playerState.playing] })
    })
  )
  unregistereds.add(
    playerEvent.on('playerLoadstart', () => {
      preStatus = 'loading'
      void sendPlayerEvent({ action: 'status', data: ['loading', playerState.playing] })
    })
  )
  unregistereds.add(
    playerEvent.on('playerWaiting', () => {
      preStatus = 'buffering'
      void sendPlayerEvent({ action: 'status', data: ['buffering', playerState.playing] })
    })
  )
  unregistereds.add(
    playerEvent.on('playerEnded', () => {
      preStatus = 'ended'
      void sendPlayerEvent({ action: 'status', data: ['ended', playerState.playing] })
    })
  )
  unregistereds.add(
    playerEvent.on('playerEmptied', () => {
      preStatus = 'paused'
      void sendPlayerEvent({ action: 'status', data: ['paused', playerState.playing] })
    })
  )
  unregistereds.add(
    playerEvent.on('playerError', () => {
      preStatus = 'error'
      void sendPlayerEvent({ action: 'status', data: ['error', playerState.playing] })
    })
  )
  unregistereds.add(
    playerEvent.on('stop', () => {
      preStatus = 'stopped'
      void sendPlayerEvent({ action: 'status', data: ['stopped', playerState.playing] })
    })
  )
  unregistereds.add(
    playerEvent.on('playStatusChanged', (state) => {
      void sendPlayerEvent({ action: 'status', data: [preStatus, state] })
    })
  )
  unregistereds.add(
    playerEvent.on('statusTextChanged', (text) => {
      void sendPlayerEvent({ action: 'statusText', data: text })
    })
  )
  unregistereds.add(
    playerEvent.on('progressChanged', (progress) => {
      void sendPlayerEvent({ action: 'progress', data: progress })
    })
  )
  unregistereds.add(
    playerEvent.on('musicChanged', (index, historyIndex, lastTrackId) => {
      void sendPlayerEvent({ action: 'musicChanged', data: { index, historyIndex, lastTrackId } })
    })
  )
  unregistereds.add(
    playerEvent.on('musicInfoChanged', (info) => {
      void sendPlayerEvent({ action: 'musicInfoUpdated', data: info })
    })
  )
  unregistereds.add(
    playerEvent.on('playInfoChanged', (info) => {
      void sendPlayerEvent({ action: 'playInfoUpdated', data: info })
    })
  )
  unregistereds.add(
    playerEvent.on('picUpdated', (pic) => {
      void sendPlayerEvent({ action: 'picUpdated', data: pic })
    })
  )
  unregistereds.add(
    playerEvent.on('lyricUpdated', (lyric) => {
      void sendPlayerEvent({ action: 'lyricUpdated', data: lyric })
    })
  )
  unregistereds.add(
    playerEvent.on('lyricOffsetUpdated', (offset) => {
      void sendPlayerEvent({ action: 'lyricOffsetUpdated', data: offset })
    })
  )
  unregistereds.add(
    playerEvent.on('playbackRateUpdated', (rate) => {
      void sendPlayerEvent({ action: 'playbackRate', data: rate })
    })
  )

  return () => {
    if (unregistereds.size) {
      for (const fn of unregistereds.values()) fn()
      unregistereds.clear()
    }
  }
}

export const registerRemotePlayerAction = () => {
  return playerServiceEvent.on('playerAction', async (action) => {
    switch (action.action) {
      case 'seek':
        seekTo(action.data)
        break
      case 'skip':
        playId(action.data)
        break
      case 'play':
        play()
        break
      case 'pause':
        pause()
        break
      case 'stop':
        stop()
        break
      case 'toggle':
        togglePlay()
        break
      case 'next':
        void skipNext()
        break
      case 'prev':
        void skipPrev()
        break
      case 'collectStatus':
        setCollectStatus(action.data)
        break
      case 'lyricOffset':
        setLyricOffset(action.data)
        break
      case 'playbackRate':
        setPlaybackRate(action.data)
        break
      case 'volume':
        setVolume(action.data)
        break
      case 'volumeMute':
        setVolumeMute(action.data)
        break
      case 'dislike':
        void dislikeMusic()
        break
      // default:
      //   console.warn('unknown action:', action)
      //   // eslint-disable-next-line no-case-declarations, @typescript-eslint/no-unused-vars
      //   let unknownAction: never = action
    }
  })
}

export const registerRemoteHistoryListAction = () => {
  return playerServiceEvent.on('playHistoryListAction', async (action) => {
    switch (action.action) {
      case 'setList':
        commit.setPlayHistoryList(action.data)
        break
      case 'addList':
        commit.addPlayHistoryList(action.data)
        break
      case 'removeIdx':
        commit.removePlayHistoryList(action.data)
        break
      // default:
      //   console.warn('unknown action:', action)
      //   // eslint-disable-next-line no-case-declarations, @typescript-eslint/no-unused-vars
      //   let unknownAction: never = action
    }
  })
}
