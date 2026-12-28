import { dbTransaction } from '../../db'
import type { DownloadMusicInfo } from './statements'
import {
  createQueryStatement,
  createInsertStatement,
  createDeleteStatement,
  createUpdateStatement,
  createUpdatePositionStatement,
  createClearStatement,
} from './statements'

/**
 * 查询下载歌曲列表
 */
export const queryDownloadList = async () => {
  const queryStatement = createQueryStatement()
  return queryStatement.all()
}

/**
 * 批量插入下载歌曲并刷新顺序
 * @param mInfos 列表
 */
export const inertDownloadList = async (mInfos: DownloadMusicInfo[], listPositions: Array<{ id: string; position: number }>) => {
  await dbTransaction(async (tx) => {
    const insertStatement = createInsertStatement(tx)
    const updatePositionStatement = createUpdatePositionStatement(tx)
    for (const info of mInfos) await insertStatement.run(info)
    for (const info of listPositions) await updatePositionStatement.run(info)
  })
}

/**
 * 批量删除下载歌曲
 * @param ids 列表
 */
export const deleteDownloadList = async (ids: string[]) => {
  await dbTransaction(async (tx) => {
    const deleteStatement = createDeleteStatement(tx)
    for (const id of ids) await deleteStatement.run(id)
  })
}

/**
 * 批量更新下载歌曲
 * @param urlInfo 列表
 */
export const updateDownloadList = async (urlInfo: DownloadMusicInfo[]) => {
  await dbTransaction(async (tx) => {
    const updateStatement = createUpdateStatement(tx)
    for (const info of urlInfo) await updateStatement.run(info)
  })
}

/**
 * 清空下载歌曲列表
 */
export const clearDownloadList = async () => {
  const clearStatement = createClearStatement()
  await clearStatement.run()
}
