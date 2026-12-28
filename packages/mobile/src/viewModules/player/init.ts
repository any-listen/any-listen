import { appState } from '@/app'

import { commandEvent } from '../command/event'
import { settingEvent } from '../setting/store/event'
import { initPlayer as initPlayerModules } from './init/index'
import { setupPlayer } from './player'
import {
  initPlayHistoryList,
  initPlayInfo,
  initPlayList,
  play,
  registerLocalPlayerAction,
  registerRemoteHistoryListAction,
  registerRemoteListAction,
  registerRemotePlayerAction,
  sendCreatedEvent,
  setCollectStatus,
  sendInited,
  setPlayMusicInfo,
  showMusicComment,
} from './store/actions'
import { playerEvent } from './store/event'
import { getPlayInfo } from './store/playerRemoteAction'
import { playerState } from './store/state'

const init = async () => {
  await setupPlayer()
  initPlayerModules()
  sendCreatedEvent()
  const { info, list, listId, source, historyList, isCollect } = await getPlayInfo()
  console.log(info)
  console.log(list.length, listId, historyList.length)
  initPlayList(list)
  initPlayInfo({
    duration: info.maxTime,
    historyIndex: info.historyIndex,
    index: info.index,
    lastTrackId: info.lastTrackId,
    isLinkedList: info.isLinkedList,
    listId,
    source,
  })
  // setPlayListId(listId, source)
  setCollectStatus(isCollect)
  initPlayHistoryList(historyList)
  const targetMusicInfo = list[info.index] as AnyListen.Player.PlayMusicInfo | undefined
  if (targetMusicInfo && !playerState.playing) {
    setPlayMusicInfo(targetMusicInfo, null, info.historyIndex)
    if (appState.appSetting['player.isSavePlayTime']) {
      playerEvent.setProgress(info.time, info.maxTime)
    }
    if (appState.appSetting['player.startupAutoPlay']) play()
  }
  sendInited()
}

export const initPlayer = () => {
  settingEvent.once('inited', () => {
    registerRemotePlayerAction()
    registerLocalPlayerAction()
    registerRemoteHistoryListAction()
    registerRemoteListAction()
    commandEvent.register('showMusicComment', async () => {
      await showMusicComment()
    })
    void init()
  })
}
