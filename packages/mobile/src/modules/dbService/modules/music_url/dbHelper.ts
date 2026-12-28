import { dbTransaction } from '../../db'
import {
  type MusicUrlInfo,
  createClearStatement,
  createCountStatement,
  createDeleteStatement,
  createInsertStatement,
  createQueryStatement,
} from './statements'

/**
 * 查询歌曲url
 * @param id 歌曲id
 * @returns url
 */
export const queryMusicUrl = async (id: string) => {
  const queryStatement = createQueryStatement()
  return (await queryStatement.get(id))?.url ?? null
}

/**
 * 批量插入歌曲url
 * @param urlInfo 列表
 */
export const inertMusicUrl = async (urlInfo: MusicUrlInfo[]) => {
  await dbTransaction(async (tx) => {
    const insertStatement = createInsertStatement(tx)
    for (const info of urlInfo) await insertStatement.run(info)
  })
}

/**
 * 批量删除歌曲url
 * @param ids 列表
 */
export const deleteMusicUrl = async (ids: string[]) => {
  await dbTransaction(async (tx) => {
    const deleteStatement = createDeleteStatement(tx)
    for (const id of ids) await deleteStatement.run(id)
  })
}

/**
 * 批量更新歌曲url
 * @param urlInfo 列表
 */
// export const updateMusicUrl = (urlInfo: MusicUrlInfo[]) => {
//   const db = getDB()
//   const updateStatement = createUpdateStatement()
//   db.transaction((urlInfo: MusicUrlInfo[]) => {
//     for (const info of urlInfo) updateStatement.run(info)
//   })(urlInfo)
// }

/**
 * 清空歌曲url
 */
export const clearMusicUrl = async () => {
  const clearStatement = createClearStatement()
  await clearStatement.run()
}

/**
 * 统计歌曲信息数量
 */
export const countMusicUrl = async () => {
  const countStatement = createCountStatement()
  return (await countStatement.get())!.count
}
