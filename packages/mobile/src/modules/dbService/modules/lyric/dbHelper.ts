import { dbTransaction } from '../../db'
import type { Lyricnfo } from './statements'
import {
  createEditedLyricClearStatement,
  createEditedLyricCountStatement,
  createEditedLyricDeleteStatement,
  createEditedLyricInsertStatement,
  createEditedLyricQueryStatement,
  createEditedLyricUpdateStatement,
  createLyricQueryStatement,
  createRawLyricClearStatement,
  createRawLyricCountStatement,
  createRawLyricDeleteStatement,
  createRawLyricInsertStatement,
  createRawLyricQueryStatement,
  createRawLyricUpdateStatement,
} from './statements'

/**
 * 查询原始歌词
 * @param id 歌曲id
 * @returns 歌词信息
 */
export const queryLyric = async (id: string) => {
  const lyricQueryStatement = createLyricQueryStatement()
  return lyricQueryStatement.all(id)
}

/**
 * 查询原始歌词
 * @param id 歌曲id
 * @returns 歌词信息
 */
export const queryRawLyric = async (id: string) => {
  const rawLyricQueryStatement = createRawLyricQueryStatement()
  return rawLyricQueryStatement.get(id)
}

/**
 * 插入原始歌词
 * @param lyric 列表
 */
export const inertRawLyric = async (lyric: Lyricnfo) => {
  await dbTransaction(async (tx) => {
    const rawLyricInsertStatement = createRawLyricInsertStatement(tx)
    const rawLyricDeleteStatement = createRawLyricDeleteStatement(tx)
    await rawLyricDeleteStatement.run(lyric.id)
    await rawLyricInsertStatement.run(lyric)
  })
}

/**
 * 批量删除原始歌词
 * @param ids 列表
 */
export const deleteRawLyric = async (ids: string[]) => {
  await dbTransaction(async (tx) => {
    const rawLyricDeleteStatement = createRawLyricDeleteStatement(tx)
    for (const id of ids) await rawLyricDeleteStatement.run(id)
  })
}

/**
 * 更新原始歌词
 * @param lyric 列表
 */
export const updateRawLyric = async (lyric: Lyricnfo) => {
  await dbTransaction(async (tx) => {
    const rawLyricUpdateStatement = createRawLyricUpdateStatement(tx)
    await rawLyricUpdateStatement.run(lyric)
  })
}

/**
 * 清空原始歌词
 */
export const clearRawLyric = async () => {
  const rawLyricClearStatement = createRawLyricClearStatement()
  await rawLyricClearStatement.run()
}

/**
 * 统计已编辑歌词数量
 */
export const countRawLyric = async () => {
  const countStatement = createRawLyricCountStatement()
  return (await countStatement.get())!.count
}

/**
 * 查询已编辑歌词
 * @param id 歌曲id
 * @returns 歌词信息
 */
export const queryEditedLyric = async (id: string) => {
  const rawLyricQueryStatement = createEditedLyricQueryStatement()
  return rawLyricQueryStatement.get(id)
}

/**
 * 批量插入已编辑歌词
 * @param lyric 列表
 */
export const inertEditedLyric = async (lyric: Lyricnfo) => {
  await dbTransaction(async (tx) => {
    const rawLyricInsertStatement = createEditedLyricInsertStatement(tx)
    const rawLyricDeleteStatement = createEditedLyricDeleteStatement(tx)
    await rawLyricDeleteStatement.run(lyric.id)
    await rawLyricInsertStatement.run(lyric)
  })
}

/**
 * 批量删除已编辑歌词
 * @param ids 列表
 */
export const deleteEditedLyric = async (ids: string[]) => {
  await dbTransaction(async (tx) => {
    const rawLyricDeleteStatement = createEditedLyricDeleteStatement(tx)
    for (const id of ids) await rawLyricDeleteStatement.run(id)
  })
}

/**
 * 批量更新已编辑歌词
 * @param lyric 列表
 */
export const updateEditedLyric = async (lyric: Lyricnfo) => {
  await dbTransaction(async (tx) => {
    const rawLyricUpdateStatement = createEditedLyricUpdateStatement(tx)
    await rawLyricUpdateStatement.run(lyric)
  })
}

/**
 * 清空已编辑歌词
 */
export const clearEditedLyric = async () => {
  const rawLyricClearStatement = createEditedLyricClearStatement()
  await rawLyricClearStatement.run()
}

/**
 * 统计已编辑歌词数量
 */
export const countEditedLyric = async () => {
  const countStatement = createEditedLyricCountStatement()
  return (await countStatement.get())!.count
}
