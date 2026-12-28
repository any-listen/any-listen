import { getSyncWebDAVState, onWebDAVSyncStatusChanged } from '@/modules/sync'

import * as commit from './commit'

export { runSyncWebDAV } from '@/modules/sync'

export const getSyncState = async () => {
  const webdavState = getSyncWebDAVState()

  return {
    webdav: {
      status: webdavState.status,
      error: webdavState.error?.message,
      nextSyncTime: webdavState.nextSyncTime,
    },
  }
}

export const registerRemoteActions = () => {
  onWebDAVSyncStatusChanged((state) => {
    commit.setWebDAVSyncStatus(state)
  })
}
