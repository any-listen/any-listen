import { dbPrepare, type Transaction } from '../../db'

export interface ListMusicInfo {
  item_id: string
  position: number
  played: number
  play_later: number
  id: string
  list_id: string
  name: string
  singer: string
  interval: string | null
  is_local: number
  meta: string
  source: number
}

export interface MusicInfo {
  id: string
  list_id: string
  name: string
  singer: string
  interval: string | null
  is_local: number
  meta: string
}

export interface PlayedInfo {
  item_id: string
  played: number
}

export interface PositionInfo {
  item_id: string
  position: number
}

/**
 * 查询语句
 * @returns 查询语句
 */
export const createQueryStatement = (tx?: Transaction) => {
  return dbPrepare<[], ListMusicInfo>(
    `
    SELECT "item_id", "position", "played", "play_later", "id", "list_id", "name", "singer", "interval", "is_local", "source", "meta"
    FROM "main"."play_list_music_info"
    ORDER BY position ASC
    `,
    tx
  )
}

/**
 * 插入语句
 * @returns 插入语句
 */
export const createInsertStatement = (tx?: Transaction) => {
  return dbPrepare<ListMusicInfo>(
    `
    INSERT INTO "main"."play_list_music_info" ("item_id", "position", "played", "play_later", "id", "list_id", "name", "singer", "is_local", "source", "interval", "meta")
    VALUES (@item_id, @position, @played, @play_later, @id, @list_id, @name, @singer, @is_local, @source, @interval, @meta)`,
    tx
  )
}

/**
 * 清空语句
 * @returns 清空语句
 */
export const createClearStatement = (tx?: Transaction) => {
  return dbPrepare(
    `
    DELETE FROM "main"."play_list_music_info"
  `,
    tx
  )
}

/**
 * 删除语句
 * @returns 删除语句
 */
export const createDeleteStatement = (tx?: Transaction) => {
  return dbPrepare<string>(
    `
    DELETE FROM "main"."play_list_music_info"
    WHERE "item_id"=?
  `,
    tx
  )
}

/**
 * 更新语句
 * @returns 更新语句
 */
export const createUpdateStatement = (tx?: Transaction) => {
  return dbPrepare<MusicInfo>(
    `
    UPDATE "main"."play_list_music_info"
    SET "name"=@name, "singer"=@singer, "is_local"=@is_local, "interval"=@interval, "meta"=@meta
    WHERE "id"=@id AND "list_id"=@list_id`,
    tx
  )
}

/**
 * 更新语句
 * @returns 更新语句
 */
export const createUpdatePlayedStatement = (tx?: Transaction) => {
  return dbPrepare<PlayedInfo>(
    `
    UPDATE "main"."play_list_music_info"
    SET "played"=@played
    WHERE "item_id"=@item_id`,
    tx
  )
}

/**
 * 更新位置语句
 * @returns 更新位置语句
 */
export const createUpdatePositionStatement = (tx?: Transaction) => {
  return dbPrepare<PositionInfo>(
    `
    UPDATE "main"."play_list_music_info"
    SET "position"=@position
    WHERE "item_id"=@item_id`,
    tx
  )
}

export const createQueryListMusicInfoStatement = (tx?: Transaction) => {
  return dbPrepare<[], Pick<ListMusicInfo, 'item_id' | 'meta'>>(
    `
    SELECT "item_id", "meta"
    FROM "main"."play_list_music_info"
    WHERE is_local=1
  `,
    tx
  )
}

export const createLocalMusicInfoUpdateStatement = (tx?: Transaction) => {
  return dbPrepare<Pick<ListMusicInfo, 'item_id' | 'meta'>>(
    `
    UPDATE "main"."play_list_music_info"
    SET "meta"=@meta
    WHERE "item_id"=@item_id`,
    tx
  )
}
