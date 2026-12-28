import { commandEvent } from '@/viewModules/command/event'

import { onPlayerCreated } from '../shared'
import { collectMusic, dislikeMusic, pause, play, skipNext, skipPrev, togglePlay, uncollectMusic } from '../store/actions'

export const initPlayCmdAction = () => {
  onPlayerCreated(() => {
    commandEvent.register('play', async () => {
      play()
    })
    commandEvent.register('pause', async () => {
      pause()
    })
    commandEvent.register('playToggle', async () => {
      togglePlay()
    })
    commandEvent.register('next', async () => {
      void skipNext()
    })
    commandEvent.register('previous', async () => {
      void skipPrev()
    })
    commandEvent.register('favorite', async () => {
      void collectMusic()
    })
    commandEvent.register('unfavorite', async () => {
      uncollectMusic()
    })
    commandEvent.register('dislike', async () => {
      void dislikeMusic()
    })
  })
}
