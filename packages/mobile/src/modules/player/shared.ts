import { LIST_IDS } from '@any-listen/common/constants'

import { appState } from '@/app'
import { dbService } from '@/modules/dbService'
import { sendMusicListAction } from '@/modules/musicLibrary/service'

import { getPlayInfo as getPlayInfoRaw } from './service'

export const checkCollect = async (minfo: AnyListen.Player.PlayMusicInfo) => {
  return minfo.listId == LIST_IDS.LOVE ? true : dbService.checkListExistMusic(LIST_IDS.LOVE, minfo.musicInfo.id)
}

// export const updatePlayCount = (name?: string, singer?: string, count?: number) => {
//   if (name) dbService.playCountAdd({ name, singer: singer! })
//   dbService.updateMetadataPlayCount(count)
// }

export const getPlayInfo = async (): Promise<AnyListen.IPCPlayer.PlayInfo> => {
  const playInfo = await getPlayInfoRaw()
  const [[list, isCollect], { listId, source }, historyList] = await Promise.all([
    dbService.getPlayList().then(async (list) => {
      const minfo = list[playInfo.index]
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (!minfo) return [list, false] as const
      return [list, await checkCollect(minfo)] as const
    }),
    dbService.queryMetadataPlayListInfo(),
    dbService.queryMetadataPlayHistoryList(),
  ])
  return {
    info: playInfo,
    list,
    listId,
    source,
    historyList,
    isCollect,
  }
}

export const getPlayerMusic = async (): Promise<AnyListen.Player.PlayMusicInfo | null> => {
  const playInfo = await getPlayInfoRaw()
  const list = await dbService.getPlayList()
  return list[playInfo.index] ?? null
}

export const collectMusic = async () => {
  const music = await getPlayerMusic()
  if (!music) return
  await sendMusicListAction({
    action: 'list_music_add',
    data: {
      id: LIST_IDS.LOVE,
      musicInfos: [music.musicInfo],
      addMusicLocationType: appState.appSetting['list.addMusicLocationType'],
    },
  })
}

export const uncollectMusic = async () => {
  const music = await getPlayerMusic()
  if (!music) return
  await sendMusicListAction({
    action: 'list_music_remove',
    data: {
      listId: LIST_IDS.LOVE,
      ids: [music.musicInfo.id],
    },
  })
}
