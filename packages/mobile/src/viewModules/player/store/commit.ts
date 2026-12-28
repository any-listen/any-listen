import { arrPush, arrPushByPosition, formatPlayTime2 } from '@any-listen/common/utils'

import { playerEvent } from './event'
import { playerState, type InitState } from './state'

type PlayerMusicInfoKeys = keyof AnyListen.Player.MusicInfo
const musicInfoKeys: PlayerMusicInfoKeys[] = Object.keys(playerState.musicInfo) as PlayerMusicInfoKeys[]

export const sendInited = () => {
  if (playerState.inited) return
  playerState.inited = true
  playerEvent.inited()
}

export const initPlayInfo = (playInfo: AnyListen.Player.PlayInfo) => {
  playerState.playInfo = { ...playInfo }
  playerEvent.playInfoChanged(playerState.playInfo)
}

export const setPlayInfo = (index: number, listId: string) => {
  playerState.playInfo = { ...playerState.playInfo, index, listId }

  playerEvent.playInfoChanged({ index, listId })
}

export const updatePlayIndex = (index: number, historyIndex?: number, lastTrackId?: string | null) => {
  const changedInfo: Partial<AnyListen.Player.PlayInfo> = { index }
  if (historyIndex != null) changedInfo.historyIndex = historyIndex
  if (lastTrackId !== undefined) changedInfo.lastTrackId = lastTrackId
  playerState.playInfo = { ...playerState.playInfo, ...changedInfo }

  playerEvent.playInfoChanged(changedInfo)
}

export const updatePlayHistoryIndex = (historyIndex: number) => {
  playerState.playInfo = { ...playerState.playInfo, historyIndex }

  playerEvent.playInfoChanged({ historyIndex })
}

export const setPlayListId = (listId: string | null, source: AnyListen.Player.SourceType) => {
  playerState.playInfo = { ...playerState.playInfo, listId, source }

  playerEvent.playInfoChanged({ listId, source })
}

export const setIsLinkedList = (isLinkedList: boolean) => {
  playerState.playInfo = { ...playerState.playInfo, isLinkedList }

  playerEvent.playInfoChanged({ isLinkedList })
}

export const setPlayMusicInfo = (info: AnyListen.Player.PlayMusicInfo | null) => {
  playerState.playMusicInfo = info ? { ...info } : null

  playerEvent.playMusicInfoChanged(playerState.playMusicInfo)
}

export const setPlayerTitle = (title: string | null) => {
  playerState.title = title

  playerEvent.titleChanged(title)
}

export const setMusicInfo = (_musicInfo: Partial<AnyListen.Player.MusicInfo> | null) => {
  _musicInfo ||= {
    id: null,
    pic: null,
    lrc: null,
    tlrc: null,
    rlrc: null,
    awlrc: null,
    rawlrc: null,
    name: '',
    singer: '',
    album: '',
    collect: false,
  }
  const musicInfo = { ...playerState.musicInfo }
  const changedInfo: Partial<AnyListen.Player.MusicInfo> = {}
  for (const key of musicInfoKeys) {
    const val = _musicInfo[key]
    if (val !== undefined) {
      // @ts-expect-error
      musicInfo[key] = val
      // @ts-expect-error
      changedInfo[key] = val
    }
  }

  if (Object.keys(changedInfo).length == 0) return
  playerState.musicInfo = musicInfo
  playerEvent.musicInfoChanged(changedInfo)
}

export const setPlaying = (playing: boolean) => {
  if (playerState.playing == playing) return
  playerState.playing = playing
  playerState.isPlayedStop &&= false

  playerEvent.playStatusChanged(playing)
}

export const setPlayerPlaying = (playerPlaying: boolean) => {
  if (playerState.playerPlaying == playerPlaying) return
  playerState.playerPlaying = playerPlaying

  playerEvent.playerPlayStatusChanged(playerPlaying)
}

export const setStatusText = (statusText: string) => {
  playerState.statusText = statusText
  playerEvent.statusTextChanged(statusText)
}

export const setNowPlayTime = (time: number) => {
  if (playerState.progress.nowPlayTime === time) return
  const oldProgress = playerState.progress
  const progress = {
    ...playerState.progress,
    nowPlayTime: time,
    nowPlayTimeStr: formatPlayTime2(time),
    progress: playerState.progress.maxPlayTime ? time / playerState.progress.maxPlayTime : 0,
  }
  playerState.progress = progress
  playerEvent.progressChanged(progress, oldProgress)
}
export const setMaxPlayTime = (time: number) => {
  if (playerState.progress.maxPlayTime === time) return
  playerState.playInfo = { ...playerState.playInfo, duration: time }

  playerEvent.playInfoChanged({ duration: time })

  const progress = {
    ...playerState.progress,
    maxPlayTime: time,
    maxPlayTimeStr: formatPlayTime2(time),
    progress: time ? playerState.progress.nowPlayTime / time : 0,
  }
  playerState.progress = progress
  playerEvent.durationChanged(progress)
}
export const setBufferTime = (time: number) => {
  if (playerState.bufferTime === time) return
  playerState.bufferTime = time

  playerEvent.bufferTimeChanged(time)
}
// export const setMaxPlayTimeManually = (time: number) => {
//   playerState.playInfo.duration = time

//   playerState.progress.maxPlayTime = time
//   playerState.progress.maxPlayTimeStr = formatPlayTime2(time)
//   playerState.progress.progress = time ? playerState.progress.nowPlayTime / time : 0

//   playerEvent.durationChanged({ ...playerState.progress })
// }
export const setProgress = (currentTime: number, totalTime: number) => {
  const oldProgress = playerState.progress

  playerState.playInfo = { ...playerState.playInfo, duration: totalTime }

  playerEvent.playInfoChanged({ duration: totalTime })

  const progress = {
    ...playerState.progress,
    nowPlayTime: currentTime,
    nowPlayTimeStr: formatPlayTime2(currentTime),
    maxPlayTime: totalTime,
    maxPlayTimeStr: formatPlayTime2(totalTime),
    progress: 0,
  }
  progress.progress = totalTime ? progress.nowPlayTime / currentTime : 0
  playerState.progress = progress
  playerEvent.durationChanged(progress)
  playerEvent.progressChanged(progress, oldProgress)
}

export const setPlayListMusic = (list: AnyListen.Player.PlayMusicInfo[]) => {
  playerState.playList = [...list]

  playerEvent.playListMusicOverwrited(list)
  playerEvent.playListMusicChanged(playerState.playList)
  playerEvent.playListChanged(playerState.playList)
}

export const addPlayListMusic = (position: number, list: AnyListen.Player.PlayMusicInfo[]) => {
  const newList = [...playerState.playList]
  if (position < 0 || position >= newList.length) {
    arrPush(newList, list)
  } else {
    arrPushByPosition(newList, list, position)
  }

  playerState.playList = newList
  playerEvent.playListMusicAdded(position, list)
  playerEvent.playListMusicChanged(newList)
  playerEvent.playListChanged(newList)
}

export const removePlayListMusic = (ids: string[]) => {
  const newList = playerState.playList.filter((l) => !ids.includes(l.itemId))

  playerState.playList = newList
  playerEvent.playListMusicRemoved(ids)
  playerEvent.playListMusicChanged(newList)
  playerEvent.playListChanged(newList)
}

export const updatePlayListMusic = (info: AnyListen.Player.PlayMusicInfo[]) => {
  const musicMap = new Map<string, AnyListen.Player.PlayMusicInfo>()
  for (const music of info) musicMap.set(music.itemId, music)

  const newList = playerState.playList.map((oInfo) => {
    const info = musicMap.get(oInfo.itemId)
    if (!info) return oInfo
    return {
      ...oInfo,
      musicInfo: {
        ...oInfo.musicInfo,
        name: info.musicInfo.name,
        singer: info.musicInfo.singer,
        isLocal: info.musicInfo.isLocal,
        interval: info.musicInfo.interval,
        meta: info.musicInfo.meta,
      } as AnyListen.Player.PlayMusicInfo['musicInfo'],
    }
  })

  playerState.playList = newList
  playerEvent.playListChanged(newList)
}

export const updatePlayListMusicPlayed = (played: boolean, ids: string[]) => {
  const idSet = new Set(ids)
  const newList = playerState.playList.map((info) => (idSet.has(info.itemId) ? { ...info, played } : info))

  playerState.playList = newList
  playerEvent.playListChanged(newList)
}

export const updatePlayListMusicPlayedAll = (played: boolean) => {
  const newList = playerState.playList.map((info) => {
    return { ...info, played }
  })

  playerState.playList = newList
  playerEvent.playListChanged(newList)
}

export const updatePlayListMusicPosition = (position: number, ids: string[]) => {
  const newList = [...playerState.playList]

  const updateInfos: AnyListen.Player.PlayMusicInfo[] = []

  for (let i = newList.length - 1; i >= 0; i--) {
    if (ids.includes(newList[i].itemId)) {
      const list = newList.splice(i, 1)[0]
      updateInfos.push(list)
    }
  }
  position = Math.min(newList.length, position)

  arrPushByPosition(newList, updateInfos, position)
  playerState.playList = newList

  playerEvent.playListMusicChanged(newList)
  playerEvent.playListChanged(newList)
}

export const setPlayedStop = (isPlayedStop: boolean) => {
  playerState.isPlayedStop = isPlayedStop
}

export const setDislikeIds = (ids: Set<string>) => {
  playerState.dislikeIds = new Set(ids)
}

export const setLoadErrorPicUrl = (url: string) => {
  playerState.loadErrorPicUrl = url
}

export const setPicLoadStatus = (status: InitState['picLoadStatus']) => {
  if (playerState.picLoadStatus === status) return
  playerState.picLoadStatus = status
  playerEvent.picLoadStatusChanged(status)
}

export const setPlayHistoryList = (list: AnyListen.IPCPlayer.PlayHistoryListItem[]) => {
  playerState.playHistoryList = [...list]
  playerEvent.playHistoryListOverwrited(list)
  playerEvent.playHistoryListChanged(playerState.playHistoryList)
}
export const addPlayHistoryList = (ids: AnyListen.IPCPlayer.PlayHistoryListItem[]) => {
  playerState.playHistoryList = arrPush([...playerState.playHistoryList], ids)
  playerEvent.playHistoryListAdded(ids)
  playerEvent.playHistoryListChanged(playerState.playHistoryList)
}
export const removePlayHistoryList = (idxs: number[]) => {
  idxs.sort((a, b) => b - a)
  const newList = [...playerState.playHistoryList]
  for (const idx of idxs) newList.splice(idx, 1)
  playerState.playHistoryList = newList
  playerEvent.playHistoryListRemoved(idxs)
  playerEvent.playHistoryListChanged(newList)
}

export const setVolume = (volume: number) => {
  playerState.volume = volume
  playerEvent.volumeChanged(volume)
}
export const setVolumeMute = (mute: boolean) => {
  playerState.volumeMute = mute
  playerEvent.volumeMuteChanged(mute)
}

export const setPlaybackRate = (rate: number) => {
  playerState.playbackRate = rate
  playerEvent.playbackRateUpdated(rate)
}
