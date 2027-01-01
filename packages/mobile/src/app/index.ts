import { DEFAULT_LANG } from '@any-listen/common/constants'
import { Appearance, AppState } from 'react-native'

import { commandEvent } from '@/modules/command/event'
import { logs } from '@/modules/logs'
// import { startCheckUpdateTimeout, update } from '@/shared/update'
import { onWindowSizeChange } from '@/shared/nativeModules/app'
import { Dirs, joinPath, mkdir } from '@/shared/nativeModules/fileSystem'
import { exitApp } from '@/shared/tools'
import { startCheckUpdateTimeout, update } from '@/shared/update'

import { version } from '../../package.json'
import { initAppSetting, saveSetting } from './data'
import { initDeviceId } from './deviceId'
import { appEvent } from './event'
import { appState } from './state'

const initState = () => {
  appState.shouldUseDarkColors = (Appearance.getColorScheme() ?? 'light') == 'dark'

  appState.version.version = version
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  appState.version.commit = __GIT_COMMIT__ || ''
  appState.version.commitDate = __GIT_COMMIT_DATE__ ? new Date(__GIT_COMMIT_DATE__).getTime() : 0
  appState.appActive = AppState.currentState == 'active'
}

const setUserDataPath = async () => {
  const userDataPath = Dirs.DocumentDir
  appState.dataPath = joinPath(userDataPath, 'AnyListenDatas')

  appState.cacheDataPath = joinPath(appState.dataPath, 'cache')
  appState.tempDataPath = joinPath(appState.dataPath, 'temp')
  await mkdir(appState.dataPath)
  await mkdir(appState.cacheDataPath)
  await mkdir(appState.tempDataPath)
}

// export const registerDeeplink = () => {
//   Linking.addEventListener('url', ({ url }) => {
//     if (!URL_SCHEME_RXP.test(url)) return
//     appEvent.second_instance(url)
//   })
// }

const listenerElectronEvent = () => {
  AppState.addEventListener('change', (state) => {
    appState.appActive = state == 'active'
    appEvent.active_change(appState.appActive)
  })

  onWindowSizeChange((size) => {
    appState.windowSize.width = size.width
    appState.windowSize.height = size.height
  })

  Appearance.addChangeListener(({ colorScheme }) => {
    const shouldUseDarkColors = (colorScheme ?? 'light') == 'dark'
    if (appState.shouldUseDarkColors == shouldUseDarkColors) return
    appState.shouldUseDarkColors = shouldUseDarkColors
    appEvent.system_theme_change(shouldUseDarkColors)
  })
}

const listenerAppEvent = () => {
  appEvent.on('updated_config', (keys, setting) => {
    if (keys.includes('common.langId')) {
      appEvent.locale_change(setting['common.langId'] ?? DEFAULT_LANG)
    }
    if (keys.includes('common.fontSize')) {
      appState.fontSize = setting['common.fontSize']!
      appEvent.font_size_change(setting['common.fontSize']!)
    }
  })
  appEvent.on('inited', () => {
    if (__DEV__) return
    void startCheckUpdateTimeout()
  })
  commandEvent.register('exit', async () => {
    await exitApp()
  })
  update.on('checking_for_update', () => {
    appState.version.status = 'checking'
  })
  update.on('update_available', (info) => {
    appState.version.isLatest = false
    appState.version.status = 'idle'
    appState.version.newVersion = info
  })
  update.on('update_not_available', (info) => {
    appState.version.isLatest = true
    appState.version.status = 'idle'
    appState.version.newVersion = info
  })
  update.on('error', (err) => {
    console.log(err)
    appState.version.status = 'error'
    logs.App.logcat.info('Check Update Error:', err)
  })
  update.on('download_progress', (info) => {
    if (appState.version.status != 'downloading') {
      appState.version.status = 'downloading'
    }
    appState.version.progress = info

    let logMessage = `Download speed: ${info.bytesPerSecond}`
    logMessage = `${logMessage} - Downloaded ${info.percent}%`
    logMessage = `${logMessage} (${info.transferred}/${info.total})`
    logs.App.logcat.info(logMessage)
  })
  update.on('update_downloaded', () => {
    appState.version.status = 'downloaded'
  })
  update.on('ignore_version', (version) => {
    appState.version.ignoreVersion = version
  })
}

export const initAppEnv = async () => {
  initState()
  // registerDeeplink()
  listenerElectronEvent()
  await setUserDataPath()
  ;[appState.machineId, appState.appSetting] = await Promise.all([
    initDeviceId(appState.dataPath),
    initAppSetting().then((res) => res.setting),
  ])
  appState.fontSize = appState.appSetting['common.fontSize']

  listenerAppEvent()
  // initCommon({
  //   getSettings: () => appState.appSetting,
  //   showMessageBox: async (key, options) => {
  //     return rendererIPC.showMessageBox(key, '', options)
  //   },
  //   translate: (key, val) => i18n.t(key, val),
  //   trashItem,
  //   logger,
  // })
}

/**
 * 更新配置
 * @param setting 新设置
 */
export const updateSetting = (setting: Partial<AnyListen.AppSettingMobile>) => {
  const { setting: newSetting, updatedSettingKeys, updatedSetting } = saveSetting(setting)
  appState.appSetting = newSetting
  if (!updatedSettingKeys.length) return
  appEvent.updated_config(updatedSettingKeys, updatedSetting)
}

export const setBgPic = (pic: string | null) => {
  appState.bgPic = pic
  appEvent.bg_pic_updated(pic)
}

export const sendInitedEvent = () => {
  appEvent.inited()
}

export { appEvent } from './event'
export { appState } from './state'
export { getIsDefaultSettingInitialized } from './data'
