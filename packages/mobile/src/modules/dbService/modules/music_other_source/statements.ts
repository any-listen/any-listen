import { dbPrepare, type Transaction } from '../../db'

export interface MusicInfoOtherSource {
  source_id: string
  id: string
  name: string
  singer: string
  interval: string | null
  meta: string
  time: number
  order: number
}

/**
 * 创建歌曲信息查询语句
 * @returns 查询语句
 */
export const createMusicInfoQueryStatement = (tx?: Transaction) => {
  return dbPrepare<string, MusicInfoOtherSource>(
    `
    SELECT "source_id", "id", "name", "singer", "interval", "meta", "time", "order"
    FROM "main"."music_info_other_source"
    WHERE source_id=?
    ORDER BY "order" ASC
  `,
    tx
  )
}

/**
 * 创建歌曲信息插入语句
 * @returns 插入语句
 */
export const createMusicInfoInsertStatement = (tx?: Transaction) => {
  return dbPrepare<MusicInfoOtherSource>(
    `
    INSERT INTO "main"."music_info_other_source" ("id", "name", "singer", "interval", "meta", "source_id", "time", "order")
    VALUES (@id, @name, @singer, @interval, @meta, @source_id, @time, @order)
  `,
    tx
  )
}

/**
 * 创建歌曲信息清空语句
 * @returns 清空语句
 */
export const createMusicInfoClearStatement = (tx?: Transaction) => {
  return dbPrepare(
    `
    DELETE FROM "main"."music_info_other_source"
  `,
    tx
  )
}

/**
 * 创建歌曲信息删除语句
 * @returns 删除语句
 */
export const createMusicInfoDeleteStatement = (tx?: Transaction) => {
  return dbPrepare<string>(
    `
    DELETE FROM "main"."music_info_other_source"
    WHERE "source_id"=?
  `,
    tx
  )
}

/**
 * 创建数量统计语句
 * @returns 统计语句
 */
export const createCountStatement = (tx?: Transaction) => {
  return dbPrepare<[], { count: number }>('SELECT COUNT(*) as count FROM "main"."music_info_other_source"', tx)
}
