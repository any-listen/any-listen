import { MEDIA_FILE_TYPES_LOCAL } from '@any-listen/common/constants'

import { showSimpleConfirmModal } from '@/components/apis/dialog'
import { showListEditModal } from '@/components/apis/listEditModal'
import { showNotify } from '@/components/apis/notify'
import { i18n } from '@/i18n'
import { isMusicFile } from '@/shared/music'
import { selectFiles, selectManagedFolder, type FileType } from '@/shared/nativeModules/fileSystem'
import {
  addFolderMusics,
  addLocalMusics,
  removeUserList as removeUserListRemote,
  setFetchingListStatus,
  syncUserList as syncUserListRemote,
} from '@/viewModules/musicLibrary/store/actions'

export type MyListMenuAction = 'create' | 'edit' | 'update' | 'remove' | 'local_file' | 'local_file_folder'

export const syncUserList = async (listInfo: AnyListen.List.MyListInfo) => {
  setFetchingListStatus(listInfo.id, true)
  try {
    await syncUserListRemote(listInfo.id)
  } catch (err) {
    showNotify(
      i18n.t('user_list__sync_failed', {
        name: listInfo.name,
        err: err instanceof Error ? err.message : String(err),
      })
    )
    return
  } finally {
    setFetchingListStatus(listInfo.id, false)
  }
  showNotify(i18n.t('user_list__sync_successful', { name: listInfo.name }))
}

export const removeUserList = async (listInfo: AnyListen.List.MyListInfo) => {
  const confirm = await showSimpleConfirmModal(i18n.t('lists.remove_tip', { name: listInfo.name }), {
    cancelBtn: i18n.t('cancel_button_text_2'),
    confirmBtn: i18n.t('confirm_button_text_2'),
  })
  if (!confirm) return

  await removeUserListRemote([listInfo.id]).catch((err: Error) => {
    showNotify(i18n.t('user_list__remove_failed', { name: listInfo.name, err: err.message }))
  })
}

export const importLocalFile = async (listInfo: AnyListen.List.MyListInfo) => {
  let selectedFiles: FileType[]
  try {
    selectedFiles = await selectFiles({
      extTypes: [...MEDIA_FILE_TYPES_LOCAL],
      multi: true,
      persist: true,
    })
  } catch (err) {
    console.error('Select local files failed:', err)
    return
  }
  const filePaths = selectedFiles.filter((file) => isMusicFile(file.name, true)).map((file) => file.path)
  if (!filePaths.length) return

  setFetchingListStatus(listInfo.id, true)
  let failedCount: number
  try {
    failedCount = await addLocalMusics(listInfo.id, filePaths)
  } catch (err) {
    console.error('Add local files failed:', err)
    return
  } finally {
    setFetchingListStatus(listInfo.id, false)
  }

  const all = filePaths.length
  const message =
    failedCount === 0
      ? i18n.t('user_list__add_local_file_successfull', { num: all })
      : failedCount === all
        ? i18n.t('user_list__add_local_file_failed', { num: all })
        : i18n.t('user_list__add_local_file_success_part', { all, count: failedCount })
  showNotify(message)
}

export const importLocalFileFolder = async (listInfo: AnyListen.List.MyListInfo) => {
  const folder = await selectManagedFolder(true).catch((err) => {
    console.error('Select local folder failed:', err)
    return null
  })
  if (!folder) return

  setFetchingListStatus(listInfo.id, true)
  try {
    await addFolderMusics(listInfo.id, [folder.path], (message) => {
      switch (message) {
        case null:
          showNotify(i18n.t('user_list__add_local_file_folder_cancelled'))
          break
        case undefined:
          showNotify(i18n.t('user_list__add_local_file_folder_end'))
          break
        default:
          break
      }
      setFetchingListStatus(listInfo.id, false)
    })
  } catch (err) {
    console.error('Add local folder musics failed:', err)
    setFetchingListStatus(listInfo.id, false)
  }
}

export const runMyListMenuAction = (action: MyListMenuAction, listInfo: AnyListen.List.MyListInfo) => {
  switch (action) {
    case 'create':
      showListEditModal(listInfo.id)
      break
    case 'edit':
      showListEditModal(listInfo.id, true)
      break
    case 'update':
      void syncUserList(listInfo)
      break
    case 'local_file':
      void importLocalFile(listInfo)
      break
    case 'local_file_folder':
      void importLocalFileFolder(listInfo)
      break
    case 'remove':
      void removeUserList(listInfo)
      break
  }
}
