import { proxyServerState } from '@/modules/proxyServer'
import { buildUrl } from '@/shared/tools'

import { addEventListener, type Metadata, setMediaInfo } from '../player'
import { onPlayerCreated } from '../shared'
import { setPlaying } from '../store/actions'
import { playerEvent } from '../store/event'
import { playerState } from '../store/state'

export const initMediaSessionInfo = () => {
  const updateMediaSessionInfo = (lrc?: string) => {
    if (playerState.musicInfo.id == null) {
      void setMediaInfo(null)
      return
    }
    const mediaMetadata: Metadata = {
      title: playerState.musicInfo.name,
      artist: playerState.musicInfo.singer,
      album: playerState.musicInfo.album,
    }
    if (lrc != null) {
      mediaMetadata.title = lrc
      mediaMetadata.artist = playerState.title || ''
    }
    if (playerState.musicInfo.pic) {
      mediaMetadata.artwork = buildUrl(playerState.musicInfo.pic, proxyServerState.host)
    }

    void setMediaInfo(mediaMetadata)
  }
  const updateMediaSessionState = () => {
    updateMediaSessionInfo()
  }

  onPlayerCreated(() => {
    addEventListener('playerAudioFocus', ({ paused, autoResume }) => {
      setPlaying(!paused)
      if (paused) {
        playerEvent.pause()
      } else {
        playerEvent.play()
      }
    })

    // settingEvent.on('updated', (keys, settings) => {
    //   if (keys.includes('player.isShowMediaSessionLyric')) {
    //     if (!settings['player.isShowMediaSessionLyric']) {
    //       updateMediaSessionInfo()
    //     }
    //   }
    // })

    // playerEvent.on('playerPlaying', updateMediaSessionState)

    // playerEvent.on('playerEmptied', updateMediaSessionState)
    playerEvent.on('musicChanged', updateMediaSessionState)

    playerEvent.on('picUpdated', updateMediaSessionState)
  })
}
