import { dbService } from '@/modules/dbService'

import { dislikeListEvent } from './event'

export const getDislikeListInfo = async () => {
  return dbService.getDislikeListInfo()
}

export const sendDislikeAction = async (action: AnyListen.IPCDislikeList.ActionList) => {
  switch (action.action) {
    case 'dislike_data_overwrite':
      await dislikeListEvent.dislike_data_overwrite(action.data)
      break
    case 'dislike_music_add':
      await dislikeListEvent.dislike_music_add(action.data)
      break
    case 'dislike_music_clear':
      await dislikeListEvent.dislike_music_clear()
      break
  }
}

export const onDislikeAction = (
  dislikeAction: (action: AnyListen.IPCDislikeList.ActionList) => void | Promise<void>
): (() => void) => {
  const dislikMusicAdd = async (listData: AnyListen.Dislike.DislikeMusicInfo[]) => {
    return dislikeAction({
      action: 'dislike_music_add',
      data: listData,
    })
  }
  const dislikeDataOverwrite = async (rules: AnyListen.Dislike.DislikeRules) => {
    return dislikeAction({
      action: 'dislike_data_overwrite',
      data: rules,
    })
  }
  const dislikeMusicClear = async () => {
    return dislikeAction({
      action: 'dislike_music_clear',
    })
  }
  dislikeListEvent.on('dislike_music_add', dislikMusicAdd)
  dislikeListEvent.on('dislike_data_overwrite', dislikeDataOverwrite)
  dislikeListEvent.on('dislike_music_clear', dislikeMusicClear)
  return () => {
    dislikeListEvent.off('dislike_music_add', dislikMusicAdd)
    dislikeListEvent.off('dislike_data_overwrite', dislikeDataOverwrite)
    dislikeListEvent.off('dislike_music_clear', dislikeMusicClear)
  }
}

export { dislikeListEvent }
