import { dbTransaction } from '../../db'
import {
  type PlayCount,
  type PlayCountAll,
  type PlayCountKey,
  type PlayTime,
  createClearStatement,
  createCountStatement,
  createCountUpdateStatement,
  createDeleteStatement,
  createInsertStatement,
  createQueryStatement,
  createTimeUpdateStatement,
} from './statements'

/**
 * 查询播放统计
 * @returns url
 */
export const queryPlayCount = async (key: PlayCountKey) => {
  const queryStatement = createQueryStatement()
  return queryStatement.get(key)
}

/**
 * 批量插入播放统计
 */
export const insertPlayCount = async (list: PlayCountAll[]) => {
  await dbTransaction(async (tx) => {
    const insertStatement = createInsertStatement(tx)
    for (const info of list) await insertStatement.run(info)
  })
}

/**
 * 批量删除播放统计
 * @param ids 列表
 */
export const deletePlayCount = async (ids: PlayCountKey[]) => {
  await dbTransaction(async (tx) => {
    const deleteStatement = createDeleteStatement(tx)
    for (const id of ids) await deleteStatement.run(id)
  })
}

/**
 * 批量更新播放次数
 */
export const updatePlayCount = async (info: PlayCount) => {
  const updateStatement = createCountUpdateStatement()
  await updateStatement.run(info)
}

/**
 * 批量更新播放时间
 */
export const updatePlayTime = async (info: PlayTime) => {
  const updateStatement = createTimeUpdateStatement()
  await updateStatement.run(info)
}

/**
 * 清空播放统计
 */
export const clearPlayCount = async () => {
  const clearStatement = createClearStatement()
  await clearStatement.run()
}

/**
 * 统计歌曲信息数量
 */
export const countPlayCount = async () => {
  const countStatement = createCountStatement()
  return (await countStatement.get())!.count
}
