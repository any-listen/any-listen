import { dbPrepare, type Transaction } from '../../db'

export interface DownloadMusicInfo {
  id: string
  isComplate: 0 | 1
  status: AnyListen.Download.DownloadTaskStatus
  statusText: string
  progress_downloaded: number
  progress_total: number
  url: string | null
  quality: string
  ext: AnyListen.Download.FileExt
  fileName: string
  filePath: string
  musicInfo: string
  position: number
}

/**
 * 创建下载列表查询语句
 * @returns 查询语句
 */
export const createQueryStatement = (tx?: Transaction) => {
  return dbPrepare<[], DownloadMusicInfo>(
    `
    SELECT "id", "is_complate" AS "isComplate", "status", "status_text" AS "statusText", "progress_downloaded", "progress_total", "url", "quality", "ext", "file_name" AS "fileName", "file_path" AS "filePath", "music_info" AS "musicInfo", "position"
    FROM download_list
    ORDER BY "position" ASC
  `,
    tx
  )
}

/**
 * 创建下载记录插入语句
 * @returns 插入语句
 */
export const createInsertStatement = (tx?: Transaction) => {
  return dbPrepare<DownloadMusicInfo>(
    `
    INSERT INTO "main"."download_list" ("id", "is_complate", "status", "status_text", "progress_downloaded", "progress_total", "url", "quality", "ext", "file_name", "file_path", "music_info", "position")
    VALUES (@id, @isComplate, @status, @statusText, @progress_downloaded, @progress_total, @url, @quality, @ext, @fileName, @filePath, @musicInfo, @position)`,
    tx
  )
}

/**
 * 创建下载记录清空语句
 * @returns 清空语句
 */
export const createClearStatement = (tx?: Transaction) => {
  return dbPrepare(
    `
    DELETE FROM "main"."download_list"
  `,
    tx
  )
}

/**
 * 创建下载记录删除语句
 * @returns 删除语句
 */
export const createDeleteStatement = (tx?: Transaction) => {
  return dbPrepare<string>(
    `
    DELETE FROM "main"."download_list"
    WHERE "id"=?
  `,
    tx
  )
}

/**
 * 创建下载记录更新语句
 * @returns 更新语句
 */
export const createUpdateStatement = (tx?: Transaction) => {
  return dbPrepare<DownloadMusicInfo>(
    `
    UPDATE "main"."download_list"
    SET "is_complate"=@isComplate, "status"=@status, "status_text"=@statusText, "progress_downloaded"=@progress_downloaded, "progress_total"=@progress_total, "url"=@url, "file_path"=@filePath
    WHERE "id"=@id`,
    tx
  )
}

/**
 * 创建下载记录顺序更新语句
 * @returns 更新语句
 */
export const createUpdatePositionStatement = (tx?: Transaction) => {
  return dbPrepare<{ id: string; position: number }>(
    `
    UPDATE "main"."download_list"
    SET "position"=@position
    WHERE "id"=@id`,
    tx
  )
}
