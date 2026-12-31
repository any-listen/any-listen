import { DB_NAME } from '@any-listen/common/constants'
import { Alert } from 'react-native'

import { i18n } from '@/i18n'
// import { breakChangeBackup, setBackupPath } from './backupTask'
import { joinPath, unlink } from '@/shared/nativeModules/fileSystem'

import { closeDB, init, getDBPath } from './db'
import {
  dislike_list,
  download,
  lyric,
  metadata,
  music_library,
  music_other_source,
  music_url,
  play_count,
  play_list,
} from './modules'

const common = {
  // init,
  // backupDB,
  // breakChangeBackup: async () => {
  //   await breakChangeBackup(getDB())
  // },
  // setBackupPath: async (backupPath: string) => {
  //   await setBackupPath(backupPath)
  // },
  closeDB,
}

export const initDBService = async () => {
  const dataPath = getDBPath()
  const dbFileExists = await init(dataPath)
  if (dbFileExists === null) {
    const backupPath = joinPath(dataPath, `${DB_NAME}.${Date.now()}.bak`)
    await new Promise<void>((resolve) => {
      Alert.alert(
        i18n.t('database_verify_failed'),
        i18n.t('database_verify_failed_detail', { backupPath }),
        [
          {
            text: 'OK',
            onPress: async () => {
              // TODO: Implement backup logic here if needed
              await unlink(joinPath(dataPath, DB_NAME))
              resolve()
            },
          },
        ],
        { cancelable: false }
      )
    })
    // dialog.showMessageBoxSync({
    //   type: 'warning',
    //   message: i18n.t('database_verify_failed'),
    //   detail: i18n.t('database_verify_failed_detail', { backupPath }),
    // })
    // await workers.dbService.backupDB(dataPath, nativeBindingPath, backupPath)
    // openDirInExplorer(backupPath)
    // await workers.dbService.init(dataPath, nativeBindingPath, appState.machineId, appState.appSetting['backup.backupPath'])
  }
}

export const dbService = {
  ...common,
  ...metadata,
  ...play_list,
  ...music_library,
  ...lyric,
  ...music_url,
  ...music_other_source,
  ...download,
  ...dislike_list,
  ...play_count,
}
