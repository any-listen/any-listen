import { appState } from '@/app'
import { setOnUpdateInfo } from '@/modules/update'

import * as commit from './commit'

export { checkUpdate, downloadUpdate, restartUpdate } from '@/modules/update'

export const getCurrentVersionInfo = async () => {
  return appState.version
}

export const registerRemoteActions = () => {
  setOnUpdateInfo((info) => {
    commit.setUpdateInfo(info)
  })
}
