import { appState, updateSetting as setSetting } from '@/app'
import { appEvent } from '@/app'

import * as commit from './commit'

export const updateSetting = async (setting: Partial<AnyListen.AppSettingMobile>) => {
  // console.warn(setting)
  setSetting(setting)
}

export const registerRemoteSettingAction = () => {
  return appEvent.on('updated_config', (keys, setting) => {
    commit.updateSetting(keys, setting)
  })
}

export const getSetting = async () => {
  return appState.appSetting
}
