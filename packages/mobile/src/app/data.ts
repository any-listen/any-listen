import { storageDataPrefix } from '@/shared/constants'
import { getData, setData } from '@/shared/storage'

import defaultSetting from './defaultSetting'
// import migrateSetting from './config/migrateSetting'
import { appState } from './state'

const primitiveType = ['string', 'boolean', 'number']
const checkPrimitiveType = (val: unknown): boolean => val === null || primitiveType.includes(typeof val)
const mergeSetting = (
  originSetting: AnyListen.AppSettingMobile,
  targetSetting?: Partial<AnyListen.AppSettingMobile> | null
): {
  setting: AnyListen.AppSettingMobile
  updatedSettingKeys: Array<keyof AnyListen.AppSettingMobile>
  updatedSetting: Partial<AnyListen.AppSettingMobile>
} => {
  let originSettingCopy: AnyListen.AppSettingMobile = { ...originSetting }
  // const defaultVersion = targetSettingCopy.version
  const updatedSettingKeys: Array<keyof AnyListen.AppSettingMobile> = []
  const updatedSetting: Partial<AnyListen.AppSettingMobile> = {}

  if (targetSetting) {
    const originSettingKeys = Object.keys(originSettingCopy)
    const targetSettingKeys = Object.keys(targetSetting)

    if (originSettingKeys.length > targetSettingKeys.length) {
      for (const key of targetSettingKeys as Array<keyof AnyListen.AppSettingMobile>) {
        const targetValue: unknown = targetSetting[key]
        const isPrimitive = checkPrimitiveType(targetValue)
        // if (checkPrimitiveType(value)) {
        if (!isPrimitive || targetValue == originSettingCopy[key] || (originSettingCopy[key] as unknown) === undefined) continue
        updatedSettingKeys.push(key)
        // @ts-expect-error
        updatedSetting[key] = targetValue
        // @ts-expect-error
        originSettingCopy[key] = targetValue
        // } else {
        //   if (!isPrimitive && currentValue != undefined) handleMergeSetting(value, currentValue)
        // }
      }
    } else {
      for (const key of originSettingKeys as Array<keyof AnyListen.AppSettingMobile>) {
        const targetValue: unknown = targetSetting[key]
        const isPrimitive = checkPrimitiveType(targetValue)
        // if (checkPrimitiveType(value)) {
        if (!isPrimitive || targetValue == originSettingCopy[key]) continue
        updatedSettingKeys.push(key)
        // @ts-expect-error
        updatedSetting[key] = targetValue
        // @ts-expect-error
        originSettingCopy[key] = targetValue
        // } else {
        //   if (!isPrimitive && currentValue != undefined) handleMergeSetting(value, currentValue)
        // }
      }
    }
  }

  return {
    setting: originSettingCopy,
    updatedSettingKeys,
    updatedSetting,
  }
}

let isDefaultSettingInitialized = false
export const getIsDefaultSettingInitialized = () => isDefaultSettingInitialized

export const saveSetting = (setting?: Partial<AnyListen.AppSettingMobile> | null, isInit = false) => {
  let originSetting: AnyListen.AppSettingMobile
  if (isInit) {
    if (!setting) isDefaultSettingInitialized = true
    // setting &&= migrateSetting(setting)
    originSetting = { ...defaultSetting }
  } else originSetting = appState.appSetting

  const result = mergeSetting(originSetting, setting)

  result.setting.version = defaultSetting.version

  void setData(storageDataPrefix.setting, result.setting)
  return result
}

/**
 * 初始化设置
 */
export const initAppSetting = async () => {
  const setting = await getData<AnyListen.AppSettingMobile>(storageDataPrefix.setting)

  // migrate setting

  // console.log(setting)
  return saveSetting(setting, true)
}
