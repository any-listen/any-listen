import { useCallback, useSyncExternalStore } from 'react'

import { settingEvent } from './store/event'
import { settingState } from './store/state'
// import { readable } from 'svelte/store'

// export const setting = readable(settingState.setting, (set) => {
//   return settingEvent.on('updated', () => {
//     set(settingState.setting)
//   })
// })

const subscribeSetting = (callback: () => void) => settingEvent.on('updated', callback)
const getSettingSnapshot = () => settingState.setting
export const useSetting = () => {
  return useSyncExternalStore(subscribeSetting, getSettingSnapshot)
}

export const useSettingValue = <T extends keyof AnyListen.AppSettingMobile>(key: T): AnyListen.AppSettingMobile[T] => {
  const getSnapshot = useCallback(() => settingState.setting[key], [key])
  return useSyncExternalStore(subscribeSetting, getSnapshot)
}
