import { buildMusicName } from '@any-listen/common/tools'

import { i18n } from '@/i18n'
import { settingState } from '@/viewModules/setting/store/state'

import { pause } from '../player'
import { onPlayerCreated } from '../shared'
import { setPlayerPlaying, setStatusText, skipNext } from '../store/actions'
import { setPlayerTitle } from '../store/commit'
import { playerEvent } from '../store/event'
import { playerState } from '../store/state'

export const initPlayStatus = () => {
  onPlayerCreated(() => {
    playerEvent.on('play', () => {
      setPlayerPlaying(true)
    })
    playerEvent.on('pause', () => {
      setPlayerPlaying(false)
      if (playerState.playing) return
      setStatusText(i18n.t('player__paused'))
    })
    playerEvent.on('error', () => {
      setPlayerPlaying(false)
    })
    playerEvent.on('stop', () => {
      setPlayerPlaying(false)
      setPlayerTitle(null)
      setStatusText(i18n.t('player__stopped'))
      // TODO
      // setPowerSaveBlocker(false)
    })
    playerEvent.on('musicChanged', () => {
      setPlayerTitle(
        playerState.musicInfo.id
          ? buildMusicName(settingState.setting['download.fileName'], playerState.musicInfo.name, playerState.musicInfo.singer)
          : null
      )
    })
    playerEvent.on('playerPlaying', () => {
      if (!playerState.playing) void pause()
      // TODO
      // setPowerSaveBlocker(true)
    })
    playerEvent.on('playerEmptied', () => {
      setPlayerPlaying(false)
      // TODO
      // setPowerSaveBlocker(false)
    })
    // playerEvent.on('playerStop', () => {
    //   setPlayerPlaying(false)
    //   // TODO
    //   // setPowerSaveBlocker(false)
    // })
    playerEvent.on('playerEnded', () => {
      setPlayerPlaying(false)
      setStatusText(i18n.t('player__end'))
      void skipNext(true)
    })
  })
}
