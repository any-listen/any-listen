import { playerEvent } from '@/viewModules/player/store/event'
import { playerState } from '@/viewModules/player/store/state'
import { settingEvent } from '@/viewModules/setting/store/event'
import { settingState } from '@/viewModules/setting/store/state'

import { getTimes } from '../player/player'
// import * as desktopLyric from './desktopLyric'
import * as lyric from './lyric'
import { setOffset } from './store/action'

const getCurrentTime = async () => {
  return (await getTimes()).currentTime * 1000
}

const play = async () => {
  // if (!musicInfo.lrc) return
  const currentTime = await getCurrentTime()
  lyric.play(currentTime)
}
const pause = () => {
  lyric.pause()
}

const stop = () => {
  lyric.stop()
}

const setLyricOffset = (offset: number) => {
  lyric.setOffset(offset)
  setOffset(offset)
  playerEvent.lyricOffsetUpdated(offset)
  // console.log('setLyricOffset', offset)
  if (playerState.playerPlaying) queueMicrotask(play)
}

const setPlaybackRate = (rate: number) => {
  lyric.setPlaybackRate(rate)

  if (playerState.playerPlaying) queueMicrotask(play)
}

const setLyric = () => {
  if (!playerState.musicInfo.id) return
  if (playerState.musicInfo.lrc) {
    const extendedLyrics = []
    if (settingState.setting['player.isShowLyricRoma'] && playerState.musicInfo.rlrc) {
      extendedLyrics.push(playerState.musicInfo.rlrc)
    }
    if (settingState.setting['player.isShowLyricTranslation'] && playerState.musicInfo.tlrc) {
      extendedLyrics.push(playerState.musicInfo.tlrc)
    }
    if (settingState.setting['player.isSwapLyricTranslationAndRoma']) {
      extendedLyrics.reverse()
    }
    lyric.setLyric(
      // settingState.setting['player.isPlayAwlrc'] && playerState.musicInfo.awlrc
      //   ? playerState.musicInfo.awlrc
      //   : playerState.musicInfo.lrc,
      playerState.musicInfo.lrc,
      extendedLyrics
    )
  }

  if (playerState.playerPlaying) queueMicrotask(play)
}
const watchSettings = [
  'player.isShowLyricTranslation',
  'player.isShowLyricRoma',
  'player.isSwapLyricTranslationAndRoma',
  'player.isPlayAwlrc',
] satisfies Array<keyof AnyListen.AppSetting>

export const initLyric = () => {
  settingEvent.on('inited', () => {
    lyric.initLyric()
    playerEvent.on('lyricUpdated', setLyric)
    playerEvent.on('setLyricOffset', setLyricOffset)
    playerEvent.on('setPlaybackRate', setPlaybackRate)
    settingEvent.on('updated', (keys) => {
      if (watchSettings.some((k) => keys.includes(k))) setLyric()
    })
    playerEvent.on('musicChanged', stop)
    playerEvent.on('play', play)
    playerEvent.on('pause', pause)
    playerEvent.on('stop', stop)
    playerEvent.on('error', pause)
  })
}
