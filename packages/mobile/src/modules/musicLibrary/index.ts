import { appEvent } from '@/app'

import { initMusicList as _initMusicList, musicListEvent, clearListCoverCache, runSyncUserListTask } from './service'

export const initMusicList = async () => {
  await _initMusicList()
  musicListEvent.on('list_data_overwrite', async () => {
    clearListCoverCache()
  })
  musicListEvent.on('listAction', async (action) => {
    switch (action.action) {
      case 'list_data_overwrite':
        clearListCoverCache()
        break
      case 'list_music_overwrite':
        clearListCoverCache(action.data.listId)
        break
      case 'list_music_add':
        clearListCoverCache(action.data.id)
        break
      case 'list_music_remove':
        clearListCoverCache(action.data.listId)
        break
      case 'list_music_move':
        clearListCoverCache(action.data.fromId)
        clearListCoverCache(action.data.toId)
        break
      case 'list_music_update_position':
        clearListCoverCache(action.data.listId)
        break
      case 'list_music_clear':
        for (const id of action.data) {
          clearListCoverCache(id)
        }
        break

      default:
        break
    }
  })
  appEvent.on('inited', () => {
    runSyncUserListTask()
  })
}
