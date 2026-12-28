import { dbPrepare } from '../../db'

let playInfo: AnyListen.Player.SavedPlayInfo | undefined
let playInfoInit: Promise<void> | undefined
const loadPlayInfo = async (): Promise<AnyListen.Player.SavedPlayInfo> => {
  const result = await dbPrepare<[], { field_value: string }>(`
    SELECT "field_value"
    FROM "main"."metadata"
    WHERE "field_name"='play_info'
  `).get()
  const data = result?.field_value
  if (data) {
    try {
      return JSON.parse(data) as AnyListen.Player.SavedPlayInfo
    } catch {}
  }
  return {
    index: -1,
    time: 0,
    maxTime: 0,
    historyIndex: -1,
    lastTrackId: null,
    isLinkedList: true,
  }
}
const init = async () => {
  if (playInfo !== undefined) return Promise.resolve()
  return (playInfoInit ??= loadPlayInfo()
    .then((info) => {
      playInfo ??= info
    })
    .finally(() => {
      playInfoInit = undefined
    }))
}
/**
 * 获取播放信息
 */
export const queryMetadataPlayInfo = async () => {
  await init()
  return playInfo!
}
/**
 * 保存播放信息
 * @param info
 */
export const saveMetadataPlayInfo = async (info: AnyListen.Player.SavedPlayInfo) => {
  playInfo = info
  await dbPrepare<string>(
    `
    INSERT INTO "main"."metadata" ("field_name", "field_value")
    VALUES ('play_info', ?)
  `
  ).run(JSON.stringify(playInfo))
}
