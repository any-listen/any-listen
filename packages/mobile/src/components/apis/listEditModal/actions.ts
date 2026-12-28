import { LIST_IDS } from '@any-listen/common/constants'

import { selectManagedFolder, type FileType } from '@/shared/nativeModules/fileSystem'
import { createUserList as createUserListRemote, getSubUserLists, updateUserList } from '@/viewModules/musicLibrary/store/actions'
import { musicLibraryState } from '@/viewModules/musicLibrary/store/state'

const createUserList = async (listInfo: AnyListen.List.UserListInfo) => {
  const lists = getSubUserLists(null)
  let position: number
  if (listInfo.id) {
    if (listInfo.id === LIST_IDS.LOVE || listInfo.id === LIST_IDS.DEFAULT) {
      position = 0
    } else {
      const index = lists.findIndex((l) => l.id === listInfo.id)
      position = index === -1 ? lists.length : index + 1
    }
  } else {
    position = musicLibraryState.userLists.length
  }
  await createUserListRemote(position, listInfo)
}

const editUserList = async (listInfo: AnyListen.List.UserListInfo) => {
  await updateUserList(listInfo)
}

export const saveUserList = async (
  listInfo: AnyListen.List.UserListInfo,
  item: AnyListen.List.UserListInfo | null | undefined,
  targetId?: AnyListen.List.ParentId
) => {
  if (item) {
    await editUserList(listInfo)
  } else {
    await createUserList({ ...listInfo, parentId: targetId || null })
  }
}

export const selectLocalFolder = async () => {
  try {
    const folder = (await selectManagedFolder(true)) as FileType | null
    if (!folder) return
    return folder.path
  } catch (err) {
    console.error('Select local folder failed:', err)
  }
}
