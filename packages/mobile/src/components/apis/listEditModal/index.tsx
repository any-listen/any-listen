import { showPortal } from '@/components/base/Portal'
import { musicLibraryState } from '@/viewModules/musicLibrary/store/state'

import ListEditModal from './App'

export const showListEditModal = (targetId?: string, isEdit = false) => {
  let targetInfo: AnyListen.List.UserListInfo | null = null
  if (isEdit) {
    targetInfo = musicLibraryState.userLists.find((l) => l.id === targetId) ?? null
    if (!targetInfo) return
  }
  return showPortal((close) => <ListEditModal isEdit={isEdit} targetId={targetId} targetInfo={targetInfo} onClose={close} />)
}
