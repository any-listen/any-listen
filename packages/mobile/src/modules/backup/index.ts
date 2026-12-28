import { CONFIG_FILE_EXT } from '@any-listen/common/constants'
import { buildListDataFull } from '@any-listen/common/tools'

import { appState } from '@/app'
import { i18n } from '@/i18n'
import { dbService } from '@/modules/dbService'
import { sendMusicListAction } from '@/modules/musicLibrary/service'
import { mergeFullData } from '@/modules/sync/service/shared/list/merge'
import { handleReadFile, handleSaveFile } from '@/shared/tools'

import { exportPlayListToCSV, exportPlayListToText } from './exportData'

export const exportData = async (path: string, types: AnyListen.BackupType[]) => {
  const backupData: Partial<AnyListen.BackupData> = {}
  for (const type of types) {
    switch (type) {
      case 'songlist':
        backupData.songlist = {
          version: 1,
          data: await dbService.getAllListData(),
        }
        break
      case 'txt':
        await exportPlayListToText(path, await dbService.getAllListData(), false)
        return
      case 'txt_all':
        await exportPlayListToText(path, await dbService.getAllListData(), true)
        return
      case 'csv':
        await exportPlayListToCSV(
          path,
          await dbService.getAllListData(),
          false,
          `${i18n.t('music_name')},${i18n.t('music_singer')},${i18n.t('music_album')}\n`
        )
        return
      case 'csv_all':
        await exportPlayListToCSV(
          path,
          await dbService.getAllListData(),
          true,
          `${i18n.t('music_name')},${i18n.t('music_singer')},${i18n.t('music_album')}\n`
        )
        return
      default:
        break
    }
  }
  if (!path.endsWith(CONFIG_FILE_EXT)) path += CONFIG_FILE_EXT
  await handleSaveFile(path, backupData)
}

export const importData = async (
  path: string,
  selectData: (types: AnyListen.BackupType[]) => Promise<AnyListen.BackupType[]>,
  getListMergeMode: () => Promise<AnyListen.List.MergeMode>
) => {
  const data = await handleReadFile<Partial<AnyListen.BackupData>>(path)
  const types: AnyListen.BackupType[] = []
  if (data.songlist?.data) types.push('songlist')
  if (data.settings) types.push('settings')
  const dataTypes = await selectData(types)
  for (const type of dataTypes) {
    switch (type) {
      case 'songlist': {
        const localListData = await dbService.getAllListData()
        const [listData, requiredUpdateLocalListData] = await mergeFullData(
          localListData,
          { ...localListData, ...data.songlist!.data },
          appState.appSetting['list.addMusicLocationType'],
          getListMergeMode,
          async () => {
            return dbService.getAllListData()
          }
        )
        if (requiredUpdateLocalListData) {
          await sendMusicListAction({ action: 'list_data_overwrite', data: buildListDataFull(listData) })
        }
        break
      }
      case 'settings':
        break
      default:
        break
    }
  }
}
