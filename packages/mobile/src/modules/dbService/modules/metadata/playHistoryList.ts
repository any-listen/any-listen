import { arrPush } from '@any-listen/common/common'

import { dbPrepare } from '../../db'

let playHistoryList: AnyListen.IPCPlayer.PlayHistoryListItem[] | undefined
let playHistoryListInit: Promise<void> | undefined
const loadPlayHistoryList = async (): Promise<AnyListen.IPCPlayer.PlayHistoryListItem[]> => {
  const result = await dbPrepare<[], { field_value: string }>(`
    SELECT "field_value"
    FROM "main"."metadata"
    WHERE "field_name"='play_history_list'
  `).get()

  if (!result) {
    await dbPrepare(`
      INSERT INTO "main"."metadata" ("field_name", "field_value")
      VALUES ('play_history_list', '[]')
    `).run()
    return []
  }
  try {
    return (JSON.parse(result.field_value) as AnyListen.IPCPlayer.PlayHistoryListItem[] | null) ?? []
  } catch (e) {
    return []
  }
}
const initPlayHistoryList = async () => {
  if (playHistoryList) return
  return (playHistoryListInit ??= loadPlayHistoryList()
    .then((list) => {
      playHistoryList = list
    })
    .finally(() => {
      playHistoryListInit = undefined
    }))
}
const savePlayHistoryList = async () => {
  await dbPrepare<string>(`
    UPDATE "main"."metadata"
    SET "field_value"=?
    WHERE "field_name"='play_history_list'
  `).run(JSON.stringify(playHistoryList))
}
/**
 * 获取播放历史列表
 */
export const queryMetadataPlayHistoryList = async () => {
  await initPlayHistoryList()
  return playHistoryList!
}

/**
 * 覆盖播放历史列表
 */
export const setMetadataPlayHistoryList = async (ids: AnyListen.IPCPlayer.PlayHistoryListItem[]) => {
  await initPlayHistoryList()
  if (!playHistoryList!.length && !ids.length) return
  playHistoryList = ids
  await savePlayHistoryList()
}

/**
 * 添加播放历史列表
 */
export const addMetadataPlayHistoryList = async (ids: AnyListen.IPCPlayer.PlayHistoryListItem[]) => {
  await initPlayHistoryList()
  arrPush(playHistoryList!, ids)
  await savePlayHistoryList()
}

/**
 * 添加播放历史列表
 */
export const removeMetadataPlayHistoryList = async (idxs: number[]) => {
  await initPlayHistoryList()
  idxs.sort((a, b) => b - a)
  for (const idx of idxs) playHistoryList!.splice(idx, 1)
  await savePlayHistoryList()
}
