import { DATA_KEYS, STORE_NAMES } from '@any-listen/common/constants'

import { appEvent, appState } from '@/app'
import { getData } from '@/shared/storage'
import { update } from '@/shared/update'

let onUpdateInfo: ((info: AnyListen.IPCCommon.UpdateInfo) => void) | null = null

export const initUpdate = async () => {
  update.on('checking_for_update', () => {
    // sendStatusToWindow('Checking for update...')
    onUpdateInfo?.({
      type: 'checking',
    })
  })
  update.on('update_available', (info) => {
    // sendStatusToWindow('Update available.')
    onUpdateInfo?.({
      type: 'available',
      info: {
        version: info.version,
        // isAutoUpdate: appState.appSetting['common.tryAutoUpdate'],
        isAutoUpdate: false,
        ignoreVersion: appState.version.ignoreVersion,
        // url: info.
        desc: info.desc,
        time: info.time,
        beta: info.beta,
        // isForce: boolean
        history: info.history,
      },
    })
  })
  update.on('update_not_available', (info) => {
    // sendStatusToWindow('Update not available.')
    onUpdateInfo?.({
      type: 'not_available',
      info,
    })
  })
  update.on('error', (err) => {
    // sendStatusToWindow('Error in auto_updater.')
    onUpdateInfo?.({
      type: 'error',
      message: err.message,
    })
  })
  update.on('download_progress', (progressObj) => {
    // let logMessage = `Download speed: ${progressObj.bytesPerSecond}`
    // logMessage = `${logMessage} - Downloaded ${progressObj.percent}%`
    // logMessage = `${logMessage} (${progressObj.transferred}/${progressObj.total})`
    // sendStatusToWindow(logMessage)
    onUpdateInfo?.({
      type: 'download_progress',
      info: progressObj,
    })
  })
  update.on('update_downloaded', (info) => {
    // sendStatusToWindow('Update downloaded.')
    onUpdateInfo?.({
      type: 'downloaded',
    })
  })
  appEvent.on('inited', () => {
    void getData<string>(`${STORE_NAMES.DATA}/${DATA_KEYS.ignoreVersion}`).then((version) => {
      updateIgnoreVersion(version)
    })
  })
  update.initUpdate()
}

export const setOnUpdateInfo = (callback: (info: AnyListen.IPCCommon.UpdateInfo) => void) => {
  onUpdateInfo = callback
}

export const updateIgnoreVersion = (version: string | null) => {
  update.emit('ignore_version', version)
}

export const checkUpdate = async () => {
  return update.checkForUpdates()
}

export const downloadUpdate = async () => {
  if (!(await update.isUpdateAvailable())) return
  void update.downloadUpdate()
}

export const restartUpdate = async () => {
  // appActions.setSkipTrayQuit(true)
  await update.quitAndInstall()
}
