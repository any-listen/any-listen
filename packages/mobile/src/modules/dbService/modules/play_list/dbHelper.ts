import { dbTransaction } from '../../db'
import {
  type ListMusicInfo,
  type MusicInfo,
  type PlayedInfo,
  type PositionInfo,
  createClearStatement,
  createDeleteStatement,
  createInsertStatement,
  createLocalMusicInfoUpdateStatement,
  createQueryListMusicInfoStatement,
  createQueryStatement,
  createUpdatePlayedStatement,
  createUpdatePositionStatement,
  createUpdateStatement,
} from './statements'

/**
 * 查询
 */
export const queryList = async () => {
  const queryStatement = createQueryStatement()
  return queryStatement.all()
}

/**
 * 覆盖插入
 * @param list 列表
 */
export const overrideList = async (list: ListMusicInfo[]) => {
  await dbTransaction(async (tx) => {
    const insertStatement = createInsertStatement(tx)
    const clearStatement = createClearStatement(tx)
    await clearStatement.run()
    for (const info of list) await insertStatement.run(info)
  })
}

/**
 * 批量插入
 * @param list 列表
 */
export const inertInfo = async (list: ListMusicInfo[]) => {
  await dbTransaction(async (tx) => {
    const insertStatement = createInsertStatement(tx)
    for (const info of list) await insertStatement.run(info)
  })
}

/**
 * 批量删除
 * @param ids 列表
 */
export const deleteInfo = async (ids: string[]) => {
  await dbTransaction(async (tx) => {
    const deleteStatement = createDeleteStatement(tx)
    for (const id of ids) await deleteStatement.run(id)
  })
}

/**
 * 批量更新
 * @param list 列表
 */
export const updateInfo = async (list: MusicInfo[]) => {
  await dbTransaction(async (tx) => {
    const updateStatement = createUpdateStatement(tx)
    for (const info of list) await updateStatement.run(info)
  })
}

/**
 * 批量播放状态更新
 * @param list 列表
 */
export const updatePlayedInfo = async (list: PlayedInfo[]) => {
  await dbTransaction(async (tx) => {
    const updateStatement = createUpdatePlayedStatement(tx)
    for (const info of list) await updateStatement.run(info)
  })
}

/**
 * 批量位置更新
 * @param list 列表
 */
export const updatePositionInfo = async (list: PositionInfo[]) => {
  await dbTransaction(async (tx) => {
    const updateStatement = createUpdatePositionStatement(tx)
    for (const info of list) await updateStatement.run(info)
  })
}

/**
 * 清空
 */
export const clearList = async () => {
  const clearStatement = createClearStatement()
  await clearStatement.run()
}

export const queryLocalMusicInfo = async () => {
  const queryStatement = createQueryListMusicInfoStatement()
  return queryStatement.all()
}

export const updateLocalMusicInfo = async (params: Array<Pick<ListMusicInfo, 'item_id' | 'meta'>>) => {
  await dbTransaction(async (tx) => {
    const updateStatement = createLocalMusicInfoUpdateStatement(tx)
    for (const info of params) await updateStatement.run(info)
  })
}
