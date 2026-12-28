import { SPLIT_CHAR } from '@any-listen/common/constants'

import { onDislikeAction, sendDislikeAction } from '@/modules/dislikeList'

import * as commit from './commit'

export { getDislikeListInfo as getInfo } from '@/modules/dislikeList'

export const overwirteInfo = async (data: string) => {
  await sendDislikeAction({ action: 'dislike_data_overwrite', data })
}

export const addInfo = async (data: AnyListen.Dislike.DislikeMusicInfo[]) => {
  await sendDislikeAction({
    action: 'dislike_music_add',
    data: data.map((d) => ({
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      name: d.name?.replaceAll(SPLIT_CHAR.DISLIKE_NAME, SPLIT_CHAR.DISLIKE_NAME_ALIAS),
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      singer: d.singer?.replaceAll(SPLIT_CHAR.DISLIKE_NAME, SPLIT_CHAR.DISLIKE_NAME_ALIAS),
    })),
  })
}

export const clearInfo = async () => {
  await sendDislikeAction({ action: 'dislike_music_clear' })
}

export const registerRemoteActions = () => {
  return onDislikeAction(async (action) => {
    switch (action.action) {
      case 'dislike_data_overwrite':
        commit.overwirteDislikeInfo(action.data)
        break
      case 'dislike_music_add':
        commit.addDislikeInfo(action.data)
        break
      case 'dislike_music_clear':
        commit.clearDislikeInfo()
        break

      // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check
      default:
        console.warn('unknown action:', action)
        // eslint-disable-next-line no-case-declarations, @typescript-eslint/no-unused-vars
        let unknownAction: never = action
    }
  })
}
