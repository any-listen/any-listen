import { LIST_IDS } from '@any-listen/common/constants'

import { dbPrepare, type Transaction } from '../../db'

export interface MusicInfo {
  id: string
  list_id: string
  name: string
  singer: string
  interval: string | null
  is_local: number
  meta: string
  order: number
}

export interface MusicInfoOrder {
  list_id: string
  music_id: string
  order: number
}

export interface MusicInfoQuery {
  list_id: string
}

export interface MusicInfoRemove {
  list_id: string
  id: string
}

export interface ListMusicInfoQuery {
  list_id: string
  music_id: string
}

export interface UserListInfo {
  id: string
  parent_id: string | null
  name: string
  type: string
  meta: string
  position: number
}

export interface QueryUserListInfo extends UserListInfo {
  song_count: number
}

/**
 * 创建所有默认列表查询语句
 * @returns 查询语句
 */
export const createDefaultListQueryStatement = (tx?: Transaction) => {
  return dbPrepare<[], QueryUserListInfo>(
    `
    SELECT
      sl.id,
      sl.parent_id,
      sl.name,
      sl.type,
      sl.meta,
      COUNT(s.id) AS song_count
    FROM main.my_list sl
    LEFT JOIN main.my_list_music_info s
      ON s.list_id = sl.id
    WHERE sl.type = '${LIST_IDS.DEFAULT}'
    GROUP BY
      sl.id,
      sl.parent_id,
      sl.name,
      sl.type,
      sl.meta;
    `,
    tx
  )
}

/**
 * 创建所有用户列表查询语句
 * @returns 查询语句
 */
export const createAllUserListQueryStatement = (tx?: Transaction) => {
  return dbPrepare<[], QueryUserListInfo>(
    `
    SELECT
      sl.id,
      sl.parent_id,
      sl.name,
      sl.type,
      sl.meta,
      sl.position,
      COUNT(s.id) AS song_count
    FROM main.my_list sl
    LEFT JOIN main.my_list_music_info s
      ON s.list_id = sl.id
    WHERE sl.type <> '${LIST_IDS.DEFAULT}'
    GROUP BY
      sl.id,
      sl.parent_id,
      sl.name,
      sl.type,
      sl.meta,
      sl.position
    ORDER BY sl.position ASC;
    `,
    tx
  )
}

/**
 * 创建单个列表查询语句
 * @returns 查询语句
 */
// export const createListQueryStatement = () => {
//   return dbPrepare<UserListInfo'parent_id']]>(`
//     SELECT "id", "parent_id", "name", "type", "meta", "position"
//     FROM "main"."my_list"
//     WHERE "id"=?
//     `)
// }

/**
 * 创建子列表查询语句
 * @returns 查询语句
 */
// export const createSubListQueryStatement = () => {
//   return dbPrepare<UserListInfo'parent_id']]>(`
//     SELECT "id", "parent_id", "name", "type", "meta", "position"
//     FROM "main"."my_list"
//     WHERE "parent_id"=?
//     ORDER BY position ASC
//     `)
// }

/**
 * 创建列表插入语句
 * @returns 插入语句
 */
export const createListInsertStatement = (tx?: Transaction) => {
  return dbPrepare<UserListInfo>(
    `
    INSERT INTO "main"."my_list" ("id", "parent_id", "name", "type", "meta", "position")
    VALUES (@id, @parent_id, @name, @type, @meta, @position)`,
    tx
  )
}

/**
 * 创建列表清空语句
 * @returns 清空语句
 */
export const createListClearStatement = (tx?: Transaction) => {
  return dbPrepare<NonNullable<UserListInfo['parent_id']>>(
    `
    DELETE FROM "main"."my_list"
    WHERE "parent_id"=? AND "type"<>'${LIST_IDS.DEFAULT}'
  `,
    tx
  )
}

/**
 * 创建列表清空语句
 * @returns 清空语句
 */
export const createListClearNullStatement = (tx?: Transaction) => {
  return dbPrepare(
    `
    DELETE FROM "main"."my_list"
    WHERE "parent_id" IS NULL AND "type"<>'${LIST_IDS.DEFAULT}'
  `,
    tx
  )
}

/**
 * 创建全部列表清空语句
 * @returns 清空语句
 */
export const createListClearAllStatement = (tx?: Transaction) => {
  return dbPrepare(`DELETE FROM "main"."my_list" WHERE "type"<>'${LIST_IDS.DEFAULT}'`, tx)
}

/**
 * 创建列表删除语句
 * @returns 删除语句
 */
export const createListDeleteStatement = (tx?: Transaction) => {
  return dbPrepare<string>(`DELETE FROM "main"."my_list" WHERE "id"=? AND "type"<>'${LIST_IDS.DEFAULT}'`, tx)
}

/**
 * 创建列表更新语句
 * @returns 更新语句
 */
export const createListUpdateStatement = (tx?: Transaction) => {
  return dbPrepare<UserListInfo>(
    `
    UPDATE "main"."my_list"
    SET "name"=@name, "meta"=@meta
    WHERE "id"=@id`,
    tx
  )
}

/**
 * 创建音乐信息查询语句
 * @returns 查询语句
 */
export const createMusicInfoQueryStatement = (tx?: Transaction) => {
  return dbPrepare<MusicInfoQuery, MusicInfo>(
    `
    SELECT mInfo."id", mInfo."list_id", mInfo."name", mInfo."singer", mInfo."is_local", mInfo."interval", mInfo."meta", O."order"
    FROM my_list_music_info mInfo
    LEFT JOIN my_list_music_info_order O
    ON mInfo.id=O.music_id AND O.list_id=@list_id
    WHERE mInfo.list_id=@list_id
    ORDER BY O."order" ASC
    `,
    tx
  )
}

/**
 * 创建音乐查询语句
 * @returns 查询语句
 */
export const createListMusicInfoQueryStatement = (tx?: Transaction) => {
  return dbPrepare<ListMusicInfoQuery, MusicInfo>(
    `
    SELECT mInfo."id", mInfo."name", mInfo."singer", mInfo."is_local", mInfo."interval", mInfo."meta"
    FROM my_list_music_info mInfo
    WHERE mInfo.list_id=@list_id AND mInfo.id=@music_id
    `,
    tx
  )
}

/**
 * 创建音乐信息插入语句
 * @returns 插入语句
 */
export const createMusicInfoInsertStatement = (tx?: Transaction) => {
  return dbPrepare<MusicInfo>(
    `
    INSERT INTO "main"."my_list_music_info" ("id", "list_id", "name", "singer", "is_local", "interval", "meta")
    VALUES (@id, @list_id, @name, @singer, @is_local, @interval, @meta)`,
    tx
  )
}

/**
 * 创建音乐信息更新语句
 * @returns 更新语句
 */
export const createMusicInfoUpdateStatement = (tx?: Transaction) => {
  return dbPrepare<MusicInfo>(
    `
    UPDATE "main"."my_list_music_info"
    SET "name"=@name, "singer"=@singer, "is_local"=@is_local, "interval"=@interval, "meta"=@meta
    WHERE "id"=@id AND "list_id"=@list_id`,
    tx
  )
}

/**
 * 创建清空音乐信息语句
 * @returns 删除语句
 */
export const createMusicInfoClearStatement = (tx?: Transaction) => {
  return dbPrepare('DELETE FROM "main"."my_list_music_info"', tx)
}

/**
 * 创建根据列表id批量删除音乐信息语句
 * @returns 删除语句
 */
export const createMusicInfoDeleteByListIdStatement = (tx?: Transaction) => {
  return dbPrepare<string>('DELETE FROM "main"."my_list_music_info" WHERE "list_id"=?', tx)
}

/**
 * 创建根据列表Id与音乐id批量删除音乐信息语句
 * @returns 删除语句
 */
export const createMusicInfoDeleteStatement = (tx?: Transaction) => {
  return dbPrepare<MusicInfoRemove>('DELETE FROM "main"."my_list_music_info" WHERE "id"=@id AND "list_id"=@list_id', tx)
}

/**
 * 创建根据列表Id与音乐id查询音乐信息语句
 * @returns 删除语句
 */
export const createMusicInfoByListAndMusicInfoIdQueryStatement = (tx?: Transaction) => {
  return dbPrepare<ListMusicInfoQuery, MusicInfo>(
    `SELECT "id", "name", "singer", "is_local", "interval", "meta"
    FROM "main"."my_list_music_info"
    WHERE "id"=@music_id
    AND "list_id"=@list_id`,
    tx
  )
}

/**
 * 创建根据音乐id查询音乐信息语句
 * @returns 删除语句
 */
export const createMusicInfoByMusicInfoIdQueryStatement = (tx?: Transaction) => {
  return dbPrepare<string, MusicInfo>(
    `SELECT "id", "name", "singer", "is_local", "interval", "meta", "list_id"
    FROM "main"."my_list_music_info"
    WHERE "id"=?`,
    tx
  )
}

/**
 * 创建根据列表Id与音乐id查询音乐排序语句
 * @returns 查询语句
 */
export const createMusicInfoOrderStatement = (tx?: Transaction) => {
  return dbPrepare<ListMusicInfoQuery, MusicInfoOrder>(
    `SELECT "list_id", "music_id", "order"
    FROM "main"."my_list_music_info_order"
    WHERE "list_id"=@list_id AND "music_id"=@music_id`,
    tx
  )
}

/**
 * 创建音乐信息排序插入语句
 * @returns 插入语句
 */
export const createMusicInfoOrderInsertStatement = (tx?: Transaction) => {
  return dbPrepare<MusicInfoOrder>(
    `
    INSERT INTO "main"."my_list_music_info_order" ("list_id", "music_id", "order")
    VALUES (@list_id, @music_id, @order)`,
    tx
  )
}

/**
 * 创建清空音乐排序语句
 * @returns 删除语句
 */
export const createMusicInfoOrderClearStatement = (tx?: Transaction) => {
  return dbPrepare('DELETE FROM "main"."my_list_music_info_order"', tx)
}

/**
 * 创建根据列表id删除音乐排序语句
 * @returns 删除语句
 */
export const createMusicInfoOrderDeleteByListIdStatement = (tx?: Transaction) => {
  return dbPrepare<string>('DELETE FROM "main"."my_list_music_info_order" WHERE "list_id"=?', tx)
}

/**
 * 创建根据列表Id与音乐id删除音乐排序语句
 * @returns 删除语句
 */
export const createMusicInfoOrderDeleteStatement = (tx?: Transaction) => {
  return dbPrepare<MusicInfoRemove>(
    'DELETE FROM "main"."my_list_music_info_order" WHERE "music_id"=@id AND "list_id"=@list_id',
    tx
  )
}

export const createLocalMusicInfoQueryStatement = (tx?: Transaction) => {
  return dbPrepare<[], Pick<MusicInfo, 'id' | 'list_id' | 'meta'>>(
    `
    SELECT mInfo."id", mInfo."list_id", mInfo."meta"
    FROM my_list_music_info mInfo
    WHERE mInfo.is_local=1
  `,
    tx
  )
}
export const createLocalMusicInfoUpdateStatement = (tx?: Transaction) => {
  return dbPrepare<Pick<MusicInfo, 'id' | 'list_id' | 'meta'>>(
    `
    UPDATE my_list_music_info
    SET "meta"=@meta
    WHERE "id"=@id AND "list_id"=@list_id AND is_local=1
  `,
    tx
  )
}
