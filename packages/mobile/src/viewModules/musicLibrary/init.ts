import { appEvent } from '@/app'

import { getAllList, setUserListInited } from './store/actions'
import { clearListCover } from './store/commit'
import { musicLibraryEvent } from './store/event'
import { registerListAction } from './store/listRemoteActions'

export const initMusicLibrary = () => {
  appEvent.once('inited', () => {
    registerListAction()
    musicLibraryEvent.on('listMusicChanged', (ids) => {
      for (const id of ids) {
        clearListCover(id)
      }
    })
    void init()
  })
}

const init = async () => {
  setUserListInited(false)
  try {
    await getAllList()
  } catch (error) {
    console.error('Failed to load music lists:', error)
  }
}
