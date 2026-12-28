import { appState } from '@/app'

import { runSyncWebDAV as runSync } from './sync'
import { runWebDAVSyncTask } from './task'

export const runSyncWebDAV: typeof runSync = async (options, syncOptions) => {
  return runSync(options, syncOptions).finally(() => {
    if (appState.appSetting['sync.webdav.enable']) {
      runWebDAVSyncTask()
    }
  })
}

export { cancelSyncWebDAV, getSyncWebDAVState, type SyncWebDAVOptions } from './sync'
