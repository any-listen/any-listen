import { debounceBackgroundTimer } from '@/shared/tools'
import { commandEvent } from '@/viewModules/command/event'
import { onSettingChanged } from '@/viewModules/setting/shared'
import { updateSetting } from '@/viewModules/setting/store/action'
import { settingState } from '@/viewModules/setting/store/state'

import { setMute, setVolume } from '../player'
import { onPlayerCreated } from '../shared'
import { setStateVolume, setStateVolumeMute } from '../store/actions'
import { playerEvent } from '../store/event'

let volume = 0
let setVolumeCount = 0
let isMute = false
let setMuteCount = 0

const clearVolumeCountDelay = debounceBackgroundTimer(() => {
  setVolumeCount = 0
}, 2000)

const handleSaveVolume = debounceBackgroundTimer(() => {
  void updateSetting({ 'player.volume': volume })
  setVolumeCount++
  clearVolumeCountDelay()
}, 500)
const handleSetVolume = (num: number) => {
  volume = num < 0 ? 0 : num > 1 ? 1 : num
  void setVolume(volume)
  setStateVolume(volume)
  handleSaveVolume()
}
const clearMuteCountDelay = debounceBackgroundTimer(() => {
  setMuteCount = 0
}, 2000)
const handleToggleVolumeMute = (_isMute?: boolean) => {
  let muteStatus = _isMute ?? isMute
  isMute = muteStatus
  void setMute(muteStatus)
  setStateVolumeMute(muteStatus)
  void updateSetting({ 'player.isMute': muteStatus })
  setMuteCount++
  clearMuteCountDelay()
}

export const initVolume = () => {
  onPlayerCreated(() => {
    onSettingChanged('player.volume', (val) => {
      if (setVolumeCount > 0) setVolumeCount--
      else {
        void setVolume(val)
        setStateVolume(val)
      }
    })

    onSettingChanged('player.isMute', (val) => {
      if (setMuteCount > 0) setMuteCount--
      else {
        void setMute(val)
        setStateVolumeMute(val)
      }
    })

    playerEvent.on('setVolume', (val) => {
      handleSetVolume(val)
    })

    commandEvent.register('volumeUp', async (step = 0.04) => {
      handleSetVolume(volume + step)
    })

    commandEvent.register('volumeDown', async (step = 0.04) => {
      handleSetVolume(volume - step)
    })

    commandEvent.register('muteToggle', async (mute = !isMute) => {
      handleToggleVolumeMute(mute)
    })

    volume = settingState.setting['player.volume']
    isMute = settingState.setting['player.isMute']
    // void setVolume(settingState.setting['player.volume'])
    // setMute(settingState.setting['player.isMute'])
    setStateVolume(settingState.setting['player.volume'])
    setStateVolumeMute(settingState.setting['player.isMute'])
  })
}
