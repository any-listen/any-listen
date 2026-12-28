import { addEventListener } from '../player'
import { onPlayerCreated } from '../shared'
import { playerEvent } from '../store/event'

export const initPlayerEvent = () => {
  onPlayerCreated(() => {
    addEventListener('playerState', (state) => {
      switch (state.state) {
        case 'buffering':
          playerEvent.pause()
          playerEvent.playerWaiting()
          break
        case 'connecting':
          playerEvent.playerLoadstart()
          break
        case 'paused':
          playerEvent.playerPause()
          playerEvent.pause()
          break
        case 'playing':
          playerEvent.playerPlaying()
          playerEvent.play()
          break
        case 'ended':
          playerEvent.playerEnded()
          break
        case 'none':
          playerEvent.playerEmptied()
          break
        // case 'loadeddata':
        //   playerEvent.playerLoadeddata()
        //   break
        case 'ready':
          // playerEvent.playerEmptied()
          break
        case 'stopped':
          // playerEvent.playerEmptied()
          playerEvent.playerStop()
          // playerEvent.playerEmptied()
          // playerEvent.pause()
          // playerEvent.stop()
          break
      }
    })
    addEventListener('playerError', (event) => {
      console.log('playerError', event)
      playerEvent.error(event.code)
      playerEvent.playerError(event.code)
    })
  })
}
