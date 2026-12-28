import { dbTransaction } from '../../db'
import type { MusicInfo, MusicInfoOrder, UserListInfo } from './statements'
import {
  createAllUserListQueryStatement,
  createDefaultListQueryStatement,
  // createListQueryStatement,
  // createSubListQueryStatement,
  createListClearAllStatement,
  createListClearNullStatement,
  createListClearStatement,
  createListDeleteStatement,
  createListInsertStatement,
  createListMusicInfoQueryStatement,
  createListUpdateStatement,
  createLocalMusicInfoQueryStatement,
  createLocalMusicInfoUpdateStatement,
  createMusicInfoByListAndMusicInfoIdQueryStatement,
  createMusicInfoByMusicInfoIdQueryStatement,
  createMusicInfoClearStatement,
  createMusicInfoDeleteByListIdStatement,
  createMusicInfoDeleteStatement,
  createMusicInfoInsertStatement,
  createMusicInfoOrderClearStatement,
  createMusicInfoOrderDeleteByListIdStatement,
  createMusicInfoOrderDeleteStatement,
  createMusicInfoOrderInsertStatement,
  createMusicInfoOrderStatement,
  createMusicInfoQueryStatement,
  createMusicInfoUpdateStatement,
} from './statements'

/**
 * 获取所有默认用户列表信息
 * @returns
 */
export const queryDefaultList = async () => {
  const list = createDefaultListQueryStatement().all()
  return list
}

/**
 * 获取所有用户列表信息
 * @returns
 */
export const queryAllUserList = async () => {
  const list = createAllUserListQueryStatement().all()
  return list
}

/**
 * 获取单个用户列表信息
 * @returns
 */
// export const queryUserListInfo = (parent_id: UserListInfo['id']) => {
//   const list = createListQueryStatement().get(parent_id) as UserListInfo
//   return list
// }

/**
 * 获取用户列表
 * @returns
 */
// export const querySubUserList = (parent_id: UserListInfo['parent_id']) => {
//   const list = createSubListQueryStatement().all(parent_id) as UserListInfo[]
//   return list
// }

/**
 * 批量插入用户列表
 * @param parentId 父列表id
 * @param lists 列表
 * @param isClear 是否清空列表
 */
export const inertUserLists = async (parentId: UserListInfo['parent_id'], lists: UserListInfo[], isClear = false) => {
  await dbTransaction(async (tx) => {
    const listInsertStatement = createListInsertStatement(tx)
    if (isClear) {
      if (parentId == null) {
        await createListClearNullStatement(tx).run()
      } else {
        await createListClearStatement(tx).run(parentId)
      }
    }
    for (const list of lists) {
      await listInsertStatement.run({
        id: list.id,
        parent_id: list.parent_id,
        name: list.name,
        type: list.type,
        meta: list.meta,
        position: list.position,
      })
    }
  })
}

/**
 * 批量删除用户列表及列表内歌曲
 * @param listIds 列表id
 */
export const deleteUserLists = async (listIds: string[]) => {
  await dbTransaction(async (tx) => {
    const listDeleteStatement = createListDeleteStatement(tx)
    const musicInfoDeleteByListIdStatement = createMusicInfoDeleteByListIdStatement(tx)
    const musicInfoOrderDeleteByListIdStatement = createMusicInfoOrderDeleteByListIdStatement(tx)
    for (const id of listIds) {
      await listDeleteStatement.run(id)
      await musicInfoDeleteByListIdStatement.run(id)
      await musicInfoOrderDeleteByListIdStatement.run(id)
    }
  })
}

/**
 * 批量更新用户列表
 * @param lists 列表
 */
export const updateUserLists = async (lists: UserListInfo[]) => {
  await dbTransaction(async (tx) => {
    const listUpdateStatement = createListUpdateStatement(tx)
    for (const list of lists) await listUpdateStatement.run(list)
  })
}

/**
 * 批量添加歌曲
 * @param list
 */
export const insertMusicInfoList = async (list: MusicInfo[]) => {
  await dbTransaction(async (tx) => {
    const musicInfoInsertStatement = createMusicInfoInsertStatement(tx)
    const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement(tx)
    for (const music of list) {
      await musicInfoInsertStatement.run(music)
      await musicInfoOrderInsertStatement.run({
        list_id: music.list_id,
        music_id: music.id,
        order: music.order,
      })
    }
  })
}

/**
 * 批量添加歌曲并刷新排序
 * @param list 新增歌曲
 * @param listId 列表Id
 * @param listAll 原始列表歌曲，列表去重后
 */
export const insertMusicInfoListAndRefreshOrder = async (list: MusicInfo[], listId: string, listAll: MusicInfo[]) => {
  await dbTransaction(async (tx) => {
    const musicInfoInsertStatement = createMusicInfoInsertStatement(tx)
    const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement(tx)
    const musicInfoOrderDeleteByListIdStatement = createMusicInfoOrderDeleteByListIdStatement(tx)
    await musicInfoOrderDeleteByListIdStatement.run(listId)
    for (const music of list) {
      await musicInfoInsertStatement.run(music)
      await musicInfoOrderInsertStatement.run({
        list_id: music.list_id,
        music_id: music.id,
        order: music.order,
      })
    }
    for (const music of listAll) {
      await musicInfoOrderInsertStatement.run({
        list_id: music.list_id,
        music_id: music.id,
        order: music.order,
      })
    }
  })
}

/**
 * 批量更新歌曲
 * @param list
 */
export const updateMusicInfos = async (list: MusicInfo[]) => {
  await dbTransaction(async (tx) => {
    const musicInfoUpdateStatement = createMusicInfoUpdateStatement(tx)
    for (const music of list) {
      await musicInfoUpdateStatement.run(music)
    }
  })
}

/**
 * 获取列表内的歌曲
 * @param listId 列表Id
 * @returns 列表歌曲
 */
export const queryMusicInfoByListId = async (listId: string) => {
  const musicInfoQueryStatement = createMusicInfoQueryStatement()
  return musicInfoQueryStatement.all({ list_id: listId })
}

export const queryListMusicInfo = async (listId: string, musicId: string) => {
  const musicInfoQueryStatement = createListMusicInfoQueryStatement()
  return musicInfoQueryStatement.get({ list_id: listId, music_id: musicId })
}

/**
 * 批量移动歌曲
 * @param fromId 源列表Id
 * @param ids 要移动的歌曲
 * @param musicInfos 音乐信息
 */
export const moveMusicInfo = async (fromId: string, ids: string[], musicInfos: MusicInfo[]) => {
  await dbTransaction(async (tx) => {
    const musicInfoInsertStatement = createMusicInfoInsertStatement(tx)
    const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement(tx)
    const musicInfoDeleteStatement = createMusicInfoDeleteStatement(tx)
    const musicInfoOrderDeleteStatement = createMusicInfoOrderDeleteStatement(tx)
    for (const id of ids) {
      await musicInfoDeleteStatement.run({ list_id: fromId, id })
      await musicInfoOrderDeleteStatement.run({ list_id: fromId, id })
    }
    for (const music of musicInfos) {
      await musicInfoInsertStatement.run(music)
      await musicInfoOrderInsertStatement.run({
        list_id: music.list_id,
        music_id: music.id,
        order: music.order,
      })
    }
  })
}

/**
 * 批量移动歌曲并刷新排序
 * @param fromId 源列表Id
 * @param ids 要移动的歌曲id，原始选择的歌曲
 * @param musicInfos 要移动的歌曲，目标列表去重后
 * @param toListAll 目标列表歌曲
 */
export const moveMusicInfoAndRefreshOrder = async (
  fromId: string,
  ids: string[],
  toId: string,
  musicInfos: MusicInfo[],
  toListAll: MusicInfo[]
) => {
  await dbTransaction(async (tx) => {
    const musicInfoInsertStatement = createMusicInfoInsertStatement(tx)
    const musicInfoDeleteStatement = createMusicInfoDeleteStatement(tx)
    const musicInfoOrderDeleteStatement = createMusicInfoOrderDeleteStatement(tx)
    const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement(tx)
    const musicInfoOrderDeleteByListIdStatement = createMusicInfoOrderDeleteByListIdStatement(tx)
    for (const id of ids) {
      await musicInfoDeleteStatement.run({ list_id: fromId, id })
      await musicInfoOrderDeleteStatement.run({ list_id: fromId, id })
    }
    await musicInfoOrderDeleteByListIdStatement.run(toId)
    for (const music of musicInfos) {
      await musicInfoInsertStatement.run(music)
      await musicInfoOrderInsertStatement.run({
        list_id: music.list_id,
        music_id: music.id,
        order: music.order,
      })
    }
    for (const music of toListAll) {
      await musicInfoOrderInsertStatement.run({
        list_id: music.list_id,
        music_id: music.id,
        order: music.order,
      })
    }
  })
}

/**
 * 批量移除列表内音乐
 * @param listId 列表id
 * @param ids 音乐id
 */
export const removeMusicInfos = async (listId: string, ids: string[]) => {
  await dbTransaction(async (tx) => {
    const musicInfoDeleteStatement = createMusicInfoDeleteStatement(tx)
    const musicInfoOrderDeleteStatement = createMusicInfoOrderDeleteStatement(tx)
    for (const id of ids) {
      await musicInfoDeleteStatement.run({ list_id: listId, id })
      await musicInfoOrderDeleteStatement.run({ list_id: listId, id })
    }
  })
}

/**
 * 清空列表内歌曲
 * @param list_id 列表id
 */
export const removeMusicInfoByListId = async (ids: string[]) => {
  await dbTransaction(async (tx) => {
    const musicInfoDeleteByListIdStatement = createMusicInfoDeleteByListIdStatement(tx)
    const musicInfoOrderDeleteByListIdStatement = createMusicInfoOrderDeleteByListIdStatement(tx)
    for (const id of ids) {
      await musicInfoDeleteByListIdStatement.run(id)
      await musicInfoOrderDeleteByListIdStatement.run(id)
    }
  })
}

/**
 * 创建根据列表Id与音乐id查询音乐信息
 * @param listId 列表id
 * @param musicId 音乐id
 * @returns
 */
export const queryMusicInfoByListIdAndMusicInfoId = async (listId: string, musicId: string) => {
  const musicInfoByListAndMusicInfoIdQueryStatement = createMusicInfoByListAndMusicInfoIdQueryStatement()
  return musicInfoByListAndMusicInfoIdQueryStatement.get({ list_id: listId, music_id: musicId })
}

/**
 * 创建根据音乐id查询所有列表的音乐信息
 * @param id 音乐id
 * @returns
 */
export const queryMusicInfoByMusicInfoId = async (id: string) => {
  const musicInfoByMusicInfoIdQueryStatement = createMusicInfoByMusicInfoIdQueryStatement()
  return musicInfoByMusicInfoIdQueryStatement.all(id)
}

/**
 * 批量更新歌曲位置
 * @param listId 列表id
 * @param musicInfoOrders 音乐顺序
 */
export const updateMusicInfoOrder = async (listId: string, musicInfoOrders: MusicInfoOrder[]) => {
  await dbTransaction(async (tx) => {
    const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement(tx)
    const musicInfoOrderDeleteByListIdStatement = createMusicInfoOrderDeleteByListIdStatement(tx)
    await musicInfoOrderDeleteByListIdStatement.run(listId)
    for (const orderInfo of musicInfoOrders) await musicInfoOrderInsertStatement.run(orderInfo)
  })
}

/**
 * 覆盖列表内的歌曲
 * @param listId 列表id
 * @param musicInfos 歌曲列表
 */
export const overwriteMusicInfo = async (listId: string, musicInfos: MusicInfo[]) => {
  await dbTransaction(async (tx) => {
    const musicInfoDeleteByListIdStatement = createMusicInfoDeleteByListIdStatement(tx)
    const musicInfoOrderDeleteByListIdStatement = createMusicInfoOrderDeleteByListIdStatement(tx)
    const musicInfoInsertStatement = createMusicInfoInsertStatement(tx)
    const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement(tx)
    await musicInfoDeleteByListIdStatement.run(listId)
    await musicInfoOrderDeleteByListIdStatement.run(listId)
    for (const musicInfo of musicInfos) {
      await musicInfoInsertStatement.run(musicInfo)
      await musicInfoOrderInsertStatement.run({
        list_id: musicInfo.list_id,
        music_id: musicInfo.id,
        order: musicInfo.order,
      })
    }
  })
}

/**
 * 覆盖整个列表
 * @param lists 列表
 * @param musicInfos 歌曲列表
 */
export const overwriteListData = async (lists: UserListInfo[], musicInfos: MusicInfo[]) => {
  await dbTransaction(async (tx) => {
    const listClearAllStatement = createListClearAllStatement(tx)
    const listInsertStatement = createListInsertStatement(tx)
    const musicInfoClearStatement = createMusicInfoClearStatement(tx)
    const musicInfoInsertStatement = createMusicInfoInsertStatement(tx)
    const musicInfoOrderClearStatement = createMusicInfoOrderClearStatement(tx)
    const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement(tx)
    await listClearAllStatement.run()
    for (const list of lists) {
      await listInsertStatement.run({
        id: list.id,
        parent_id: list.parent_id,
        name: list.name,
        type: list.type,
        meta: list.meta,
        position: list.position,
      })
    }
    await musicInfoClearStatement.run()
    await musicInfoOrderClearStatement.run()
    for (const musicInfo of musicInfos) {
      await musicInfoInsertStatement.run(musicInfo)
      await musicInfoOrderInsertStatement.run({
        list_id: musicInfo.list_id,
        music_id: musicInfo.id,
        order: musicInfo.order,
      })
    }
  })
}

/**
 * 获取列表内音乐的排序
 * @param listId 列表id
 * @param musicId 音乐id
 * @returns 音乐排序信息
 */
export const getMusicInfoOrder = async (listId: string, musicId: string) => {
  const musicInfoOrderStatement = createMusicInfoOrderStatement()
  return musicInfoOrderStatement.get({ list_id: listId, music_id: musicId })
}

export const queryLocalMusicInfo = async () => {
  const localMusicInfoQueryStatement = createLocalMusicInfoQueryStatement()
  return localMusicInfoQueryStatement.all()
}

export const updateLocalMusicInfo = async (params: Array<Pick<MusicInfo, 'id' | 'list_id' | 'meta'>>) => {
  await dbTransaction(async (tx) => {
    const localMusicInfoUpdateStatement = createLocalMusicInfoUpdateStatement(tx)
    for (const item of params) {
      await localMusicInfoUpdateStatement.run(item)
    }
  })
}
