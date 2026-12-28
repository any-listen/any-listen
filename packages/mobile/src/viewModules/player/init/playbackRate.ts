import { debounceBackgroundTimer } from '@/shared/tools'
import { onSettingChanged } from '@/viewModules/setting/shared'
import { updateSetting } from '@/viewModules/setting/store/action'
import { settingState } from '@/viewModules/setting/store/state'

import { setPlaybackRate } from '../player'
import { onPlayerCreated } from '../shared'
import { setStatePlaybackRate } from '../store/actions'
import { playerEvent } from '../store/event'

let rate = 0
let setValCount = 0
const clearCountDelay = debounceBackgroundTimer(() => {
  setValCount = 0
}, 2000)
const handleSave = debounceBackgroundTimer(() => {
  void updateSetting({ 'player.playbackRate': rate })
  setValCount++
  clearCountDelay()
}, 500)
const handleSetPlaybackRate = (num: number) => {
  rate = num < 0 ? 0 : num
  void setPlaybackRate(rate)
  setStatePlaybackRate(rate)
  handleSave()
}

// let setPitchValCount = 0
// const clearPitchCountDelay = debounceBackgroundTimer(() => {
//   setPitchValCount = 0
// }, 2000)
// const handleSavePitch = debounceBackgroundTimer((val: boolean) => {
//   // void updateSetting({ 'player.preservesPitch': val })
//   setPitchValCount++
//   clearPitchCountDelay()
// }, 500)
// const handleSetPreservesPitch = (val: boolean) => {
//   setPreservesPitch(val)
//   handleSavePitch(val)
// }

export const initPlaybackRate = () => {
  onPlayerCreated(() => {
    onSettingChanged('player.playbackRate', (val) => {
      if (setValCount > 0) setValCount--
      else void setPlaybackRate(val)
    })
    playerEvent.on('setPlaybackRate', (val) => {
      handleSetPlaybackRate(val)
    })

    // onSettingChanged('player.preservesPitch', (val) => {
    //   if (setPitchValCount > 0) setPitchValCount--
    //   else setPreservesPitch(val)
    // })
    // playerEvent.on('setPreservesPitch', (val) => {
    //   handleSetPreservesPitch(val)
    // })

    setStatePlaybackRate(settingState.setting['player.playbackRate'])
  })
}
