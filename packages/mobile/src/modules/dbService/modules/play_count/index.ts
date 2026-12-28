import { clearPlayCount, countPlayCount, insertPlayCount, queryPlayCount, updatePlayCount, updatePlayTime } from './dbHelper'
import type { PlayCount, PlayCountKey, PlayTime } from './statements'

/**
 * 获取播放统计
 * @param id 歌曲id
 * @returns 播放统计
 */
export const getPlayCount = async (info: PlayCountKey) => {
  return (await queryPlayCount(info)) ?? { count: 0, time: 0 }
}

/**
 * 保存播放次数统计
 * @param info url信息
 */
export const playCountAdd = async (info: PlayCountKey) => {
  let count = await queryPlayCount(info)
  if (count) await updatePlayCount({ ...info, count: count.count + 1 })
  else await insertPlayCount([{ ...info, count: 1, time: 0 }])
}

/**
 * 保存播放次数统计
 * @param info url信息
 */
export const playCountOverwrite = async (info: PlayCount) => {
  let count = await queryPlayCount(info)
  if (count) await updatePlayCount(info)
  else await insertPlayCount([{ ...info, time: 0 }])
}

/**
 * 保存播放时长统计
 * @param info url信息
 */
export const playTimeAdd = async (info: PlayTime) => {
  let count = await queryPlayCount(info)
  if (count) await updatePlayTime({ ...info, time: count.time + info.time })
  else await insertPlayCount([{ ...info, count: 1 }])
}

/**
 * 保存播放时长统计
 * @param info url信息
 */
export const playTimeOverwrite = async (info: PlayTime) => {
  let count = await queryPlayCount(info)
  if (count) await updatePlayTime(info)
  else await insertPlayCount([{ ...info, count: 1 }])
}

/**
 * 清空播放统计
 */
export const playCountClear = async () => {
  await clearPlayCount()
}

/**
 * 统计播放统计数量
 */
export const playCountCount = async () => {
  return countPlayCount()
}
