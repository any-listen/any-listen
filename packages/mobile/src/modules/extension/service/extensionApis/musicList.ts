import { cloneData } from '@any-listen/common/utils'

import { getAllUserLists, getListMusics, sendMusicListAction } from '@/modules/musicLibrary/service'

export const createMusicList = (extension: AnyListen.Extension.Extension) => {
  const musicList = {
    async getAllUserLists() {
      return cloneData(await getAllUserLists())
    },
    async getListMusics(id: string) {
      return cloneData(await getListMusics(id))
    },
    async listAction(action: AnyListen.IPCList.ActionList) {
      await sendMusicListAction(cloneData(action))
    },
  }
  return extension.grant.includes('music_list') ? musicList : ({} as typeof musicList)
}
