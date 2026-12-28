import { appEvent } from '@/app'

import { getSetting, registerRemoteSettingAction, updateSetting } from './store/action'
import { initSetting as overwriteSetting } from './store/commit'

const init = async () => {
  const setting = await getSetting()
  const newSetting = new Map<keyof AnyListen.AppSetting, unknown>()

  if (newSetting.size) void updateSetting(Object.fromEntries(newSetting.entries()))
  overwriteSetting(setting)
}

export const initSetting = () => {
  appEvent.on('inited', () => {
    registerRemoteSettingAction()

    void init()
  })
}
