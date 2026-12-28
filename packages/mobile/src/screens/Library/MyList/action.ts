import { showSimpleConfirmModal } from '@/components/apis/dialog'
import { showListEditModal } from '@/components/apis/listEditModal'
import { showNotify } from '@/components/apis/notify'
import { i18n } from '@/i18n'
import {
  removeUserList as removeUserListRemote,
  setFetchingListStatus,
  syncUserList as syncUserListRemote,
} from '@/viewModules/musicLibrary/store/actions'

export type MyListMenuAction = 'create' | 'edit' | 'update' | 'remove'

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
    case 'remove':
      void removeUserList(listInfo)
      break
  }
}
