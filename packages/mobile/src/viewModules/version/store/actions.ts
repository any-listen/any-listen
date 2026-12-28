import { DATA_KEYS, STORE_NAMES } from '@any-listen/common/constants'

import { updateIgnoreVersion } from '@/modules/update'
import { getData, LOCAL_STORE_KEYS, setData } from '@/shared/storage'

import * as commit from './commit'

export { initCurrentVersionInfo, setProgress, setUpdateInfo } from './commit'
export { checkUpdate, downloadUpdate, getCurrentVersionInfo, registerRemoteActions, restartUpdate } from './remoteActions'

const saveIgnoreVersionRemote = async (version: string | null) => {
  await setData(`${STORE_NAMES.DATA}/${DATA_KEYS.ignoreVersion}`, version)
  updateIgnoreVersion(version)
}
export const ignoreFailTip = async () => {
  await setData(`${STORE_NAMES.DATA}/${LOCAL_STORE_KEYS.updateCheckFailedTip}`, Date.now())
}
export const isIgnoreFailTip = async () => {
  return (
    Date.now() - ((await getData<number>(`${STORE_NAMES.DATA}/${LOCAL_STORE_KEYS.updateCheckFailedTip}`)) ?? 0) < 7 * 86400_000
  )
}

export const saveIgnoreVersion = async (version: string | null) => {
  await saveIgnoreVersionRemote(version)
  commit.setIgnoreVersion(version)
}
