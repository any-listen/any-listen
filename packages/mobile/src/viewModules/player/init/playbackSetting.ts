import { settingEvent } from '@/viewModules/setting/store/event'

import { type Options, setOptions } from '../player'
import { onPlayerCreated } from '../shared'

export const initPlaybackSetting = () => {
  onPlayerCreated(() => {
    settingEvent.on('updated', (keys, settings) => {
      const options: Options = {}
      let updated = false
      if (keys.includes('player.handleAudioFocus')) {
        options.handleAudioFocus = settings['player.handleAudioFocus']
        updated = true
      }
      if (keys.includes('player.enableAudioOffload')) {
        options.audioOffload = settings['player.enableAudioOffload']
        updated = true
      }
      if (keys.includes('player.cacheSize')) {
        options.maxCacheSize = settings['player.cacheSize']
        updated = true
      }
      if (updated) {
        void setOptions(options)
      }
    })
  })
}
