import { appState } from '@/app'
import { clearBackgroundTimeout, setBackgroundTimeout } from '@/shared/nativeModules/utils'

import { sendSyncWebDAVStatus } from './shared'
import { state } from './state'
import { cancelSyncWebDAV, getSyncWebDAVState, runSyncWebDAV } from './sync'

const handleSync = async () => {
  const state = getSyncWebDAVState()
  const settings = appState.appSetting
  if (state.status !== 'idle' && state.status !== 'error') return
  if (
    settings['sync.webdav.enable'] &&
    !!settings['sync.webdav.url'] &&
    !!settings['sync.webdav.username'] &&
    !!settings['sync.webdav.path'] &&
    (settings['sync.webdav.syncEnable.dislike'] || settings['sync.webdav.syncEnable.list'])
  ) {
    await runSyncWebDAV({
      url: settings['sync.webdav.url'],
      username: settings['sync.webdav.username'],
      password: settings['sync.webdav.password'],
      path: settings['sync.webdav.path'],
    })
  }
}
let webdavSyncTaskTimeout: string | undefined
export const runWebDAVSyncTask = (immediately?: boolean) => {
  if (webdavSyncTaskTimeout) {
    clearBackgroundTimeout(webdavSyncTaskTimeout)
    webdavSyncTaskTimeout = undefined
  }
  if (immediately) void handleSync()
  webdavSyncTaskTimeout = setBackgroundTimeout(() => {
    webdavSyncTaskTimeout = undefined
    void handleSync().finally(() => {
      runWebDAVSyncTask()
    })
  }, 180_000)
  state.nextSyncTime = Date.now() + 180_000
  sendSyncWebDAVStatus()
}
export const cancelWebDAVSyncTask = () => {
  if (webdavSyncTaskTimeout) {
    clearBackgroundTimeout(webdavSyncTaskTimeout)
    webdavSyncTaskTimeout = undefined
  }
  cancelSyncWebDAV()
}
