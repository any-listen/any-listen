import defaultSetting from '@/app/defaultSetting'

export interface InitState {
  setting: AnyListen.AppSettingMobile
}

// const empty = {}
export const settingState: InitState = {
  setting: { ...defaultSetting },
}
