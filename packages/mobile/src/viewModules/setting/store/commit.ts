import { settingEvent } from './event'
import { settingState } from './state'

export const initSetting = (newSetting: AnyListen.AppSettingMobile) => {
  settingState.setting = { ...newSetting }
  settingEvent.inited()
  settingEvent.updated(Object.keys(newSetting) as Array<keyof AnyListen.AppSettingMobile>, newSetting)
}

const mergeSetting = (newSetting: Partial<AnyListen.AppSettingMobile>) => {
  settingState.setting = { ...settingState.setting, ...newSetting }
}
export const updateSetting = (keys: Array<keyof AnyListen.AppSettingMobile>, setting: Partial<AnyListen.AppSettingMobile>) => {
  mergeSetting(setting)
  settingEvent.updated(keys, setting)
}
