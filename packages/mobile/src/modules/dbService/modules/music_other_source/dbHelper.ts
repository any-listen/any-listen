import { dbTransaction } from '../../db'
import {
  type MusicInfoOtherSource,
  createCountStatement,
  createMusicInfoClearStatement,
  createMusicInfoDeleteStatement,
  createMusicInfoInsertStatement,
  createMusicInfoQueryStatement,
} from './statements'

/**
 * 查询歌曲信息
 * @param id 歌曲id
 * @returns 歌曲信息
 */
export const queryMusicInfo = async (id: string) => {
  const musicInfoQueryStatement = createMusicInfoQueryStatement()
  return musicInfoQueryStatement.all(id)
}

/**
 * 批量插入歌曲信息
 * @param musicInfos 列表
 */
export const inertMusicInfo = async (musicInfos: MusicInfoOtherSource[]) => {
  await dbTransaction(async (tx) => {
    const musicInfoInsertStatement = createMusicInfoInsertStatement(tx)
    for (const info of musicInfos) await musicInfoInsertStatement.run(info)
  })
}

/**
 * 批量删除歌曲信息
 * @param ids 列表
 */
export const deleteMusicInfo = async (ids: string[]) => {
  await dbTransaction(async (tx) => {
    const musicInfoDeleteStatement = createMusicInfoDeleteStatement(tx)
    for (const id of ids) await musicInfoDeleteStatement.run(id)
  })
}

/**
 * 清空歌曲信息
 */
export const clearMusicInfo = async () => {
  const musicInfoClearStatement = createMusicInfoClearStatement()
  await musicInfoClearStatement.run()
}

/**
 * 统计歌曲信息数量
 */
export const countMusicInfo = async () => {
  const countStatement = createCountStatement()
  return (await countStatement.get())!.count
}
