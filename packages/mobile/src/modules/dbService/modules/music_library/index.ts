import { arrPush, arrPushByPosition, arrUnshift } from '@any-listen/common/common'
import { LIST_IDS } from '@any-listen/common/constants'
import { buildListDataFull } from '@any-listen/common/tools'

import { toMD5 } from '@/shared/tools'

import {
  deleteUserLists,
  getMusicInfoOrder,
  inertUserLists,
  insertMusicInfoList,
  insertMusicInfoListAndRefreshOrder,
  moveMusicInfo,
  moveMusicInfoAndRefreshOrder,
  overwriteListData,
  overwriteMusicInfo,
  queryAllUserList,
  queryDefaultList,
  // queryUserListInfo,
  queryMusicInfoByListId,
  queryMusicInfoByListIdAndMusicInfoId,
  queryMusicInfoByMusicInfoId,
  removeMusicInfoByListId,
  removeMusicInfos,
  updateMusicInfoOrder,
  updateMusicInfos,
  updateUserLists as updateUserListsFromDB,
} from './dbHelper'
import type { MusicInfo, MusicInfoOrder, QueryUserListInfo, UserListInfo } from './statements'

let defaultList: AnyListen.List.MyDefaultListInfo | undefined
let loveList: AnyListen.List.MyLoveListInfo
let lastPlayList: AnyListen.List.MyLastPlayListInfo
let userLists: AnyListen.List.UserListInfo[] = []
let musicLists = new Map<string, AnyListen.Music.MusicInfo[]>()

const setUserLists = (lists: AnyListen.List.UserListInfo[]) => {
  userLists = lists
}

const toDBListInfo = (listInfos: AnyListen.List.MyListInfo[], offset = 0): UserListInfo[] => {
  return listInfos.map((info, index) => {
    return {
      id: info.id,
      name: info.name,
      type: info.type,
      parent_id: info.parentId,
      meta: JSON.stringify(info.meta),
      position: offset + index,
    } satisfies UserListInfo
  })
}

const toDBMusicInfo = (musicInfos: AnyListen.Music.MusicInfo[], listId: string, offset = 0): MusicInfo[] => {
  return musicInfos.map((info, index) => {
    return {
      id: info.id,
      interval: info.interval,
      is_local: info.isLocal ? 1 : 0,
      list_id: listId,
      name: info.name,
      singer: info.singer,
      meta: JSON.stringify(info.meta),
      order: offset + index,
    } satisfies MusicInfo
  })
}

let rawPoss = new Map<string, number>()
const parseList = <T extends AnyListen.List.UserListInfo>(list: QueryUserListInfo) => {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  const { position, parent_id, song_count, ...newList } = list
  rawPoss.set(list.id, position)
  const listInfo = {
    ...newList,
    parentId: parent_id,
    meta: JSON.parse(newList.meta),
  }
  ;(listInfo as T).meta.songCount = song_count
  return listInfo as T
}
/**
 * 初始化列表信息
 * @param parentId 列表id
 * @param force 是否忽略缓存
 * @returns
 */
// const initListInfo = (id: UserListInfo['parentId'], force: boolean = false) => {
//   if (force) userListMap.clear()
//   if (id) {
//     if (userListMap.has(id) && !force) return
//     userListMap.set(DEFAULT_LIST_KEY, querySubUserList(id).map(parseList<AnyListen.List.UserListInfo>))
//   } else {
//     if (defaultList && !force) return
//     let lists = querySubUserList(null)
//     const userList: AnyListen.List.UserListInfo[] = []
//     userListMap.set(DEFAULT_LIST_KEY, userList)
//     for (const list of lists) {
//       const listInfo = parseList(list)
//       if (list.type == LIST_IDS.DEFAULT) {
//         switch (list.id) {
//           case LIST_IDS.DEFAULT:
//             defaultList = listInfo as AnyListen.List.MyDefaultListInfo
//             break
//           case LIST_IDS.LOVE:
//             loveList = listInfo as AnyListen.List.MyLoveListInfo
//             break
//           case LIST_IDS.LAST_PLAYED:
//             lastPlayList = listInfo as AnyListen.List.MyLastPlayListInfo
//             break
//           default:
//             console.warn('unknown list: ' + list.name + ' id: ' + list.id)
//             userList.push(listInfo as AnyListen.List.UserListInfo)
//         }
//       } else {
//         userList.push(listInfo as AnyListen.List.UserListInfo)
//       }
//     }
//   }
// }
const initListInfo = async (force = false) => {
  if (defaultList && !force) return
  // userLists = []
  const defaultLists = await queryDefaultList()
  const allUserLists = await queryAllUserList()
  for (const list of defaultLists) {
    const listInfo = parseList(list) as unknown
    switch (list.id) {
      case LIST_IDS.DEFAULT:
        defaultList = listInfo as AnyListen.List.MyDefaultListInfo
        break
      case LIST_IDS.LOVE:
        loveList = listInfo as AnyListen.List.MyLoveListInfo
        break
      case LIST_IDS.LAST_PLAYED:
        lastPlayList = listInfo as AnyListen.List.MyLastPlayListInfo
        break
      default:
        console.warn(`unknown list: ${list.name} id: ${list.id}`)
      // userLists.push(listInfo as AnyListen.List.UserListInfo)
    }
  }

  rawPoss.clear()
  userLists = allUserLists.map(parseList<AnyListen.List.UserListInfo>)

  // const lists = queryAllList()
  // const newUserLists: Record<string, AnyListen.List.UserListInfo[]> = {
  //   [DEFAULT_LIST_KEY]: [],
  // }
  // for (const list of lists) {
  //   const listInfo = parseList(list)
  //   if (list.type == LIST_IDS.DEFAULT) {
  //     switch (list.id) {
  //       case LIST_IDS.DEFAULT:
  //         defaultList = listInfo as AnyListen.List.MyDefaultListInfo
  //         break
  //       case LIST_IDS.LOVE:
  //         loveList = listInfo as AnyListen.List.MyLoveListInfo
  //         break
  //       case LIST_IDS.LAST_PLAYED:
  //         lastPlayList = listInfo as AnyListen.List.MyLastPlayListInfo
  //         break
  //       default:
  //         console.warn('unknown list: ' + list.name + ' id: ' + list.id)
  //         newUserLists[DEFAULT_LIST_KEY].push(listInfo as AnyListen.List.UserListInfo)
  //     }
  //   } else {
  //     const id = (listInfo as AnyListen.List.UserListInfo).parentId ?? DEFAULT_LIST_KEY
  //     let lists = newUserLists[id]
  //     if (!lists) lists = newUserLists[id] = []
  //     lists.push(listInfo as AnyListen.List.UserListInfo)
  //   }
  // }
  // userListMap = new Map(Object.entries(newUserLists))
}
const initUserList = async (force = false) => {
  if (!force && userLists.length) return
  rawPoss.clear()
  setUserLists((await queryAllUserList()).map(parseList<AnyListen.List.UserListInfo>))
}

const filterUserLists = (parentId: UserListInfo['parent_id']) => {
  return userLists.filter((l) => l.parentId === parentId)
}
const overwriteUserList = (parentId: UserListInfo['parent_id'], lists: AnyListen.List.UserListInfo[]) => {
  const newList = userLists.filter((l) => l.parentId !== parentId)
  userLists = [...newList, ...lists]
}

const getAllListInfo = async () => {
  await initListInfo()
  return [defaultList!, loveList!, lastPlayList!, ...userLists]
}

/**
 * 获取所有用户列表
 * @returns
 */
const getAllUserLists = async (): Promise<AnyListen.List.MyAllList> => {
  await initListInfo()

  return {
    defaultList: defaultList!,
    loveList,
    lastPlayList,
    userList: userLists,
  }
}

const getUserListById = async (id: string) => {
  await initListInfo()
  return userLists.find((l) => l.id === id)
}

/**
 * 获取用户列表
 * @returns
 */
const getUserLists = async (parentId: AnyListen.List.ParentId): Promise<AnyListen.List.UserListInfo[]> => {
  await initListInfo()
  return filterUserLists(parentId)
}

/**
 * 批量创建列表
 * @param position 列表位置
 * @param lists 列表信息
 */
const createUserLists = async (position: number, lists: AnyListen.List.UserListInfo[]) => {
  if (!lists.length) return
  await initListInfo()
  const parentId = lists[0].parentId
  const userLists = filterUserLists(parentId)
  if (position < 0 || position >= userLists.length) {
    // 如果是最末尾，那么取最后一个列表的原始位置 + 1 作为新列表的原始位置，否则新列表的原始位置为 position
    // 因为原始 pos 可能比 userLists.length 大，所以不能直接用 userLists.length 作为新列表的原始位置
    const order = userLists.length ? (rawPoss.get(userLists.at(-1)!.id) ?? userLists.length) + 1 : 0
    const newLists = toDBListInfo(lists, order)
    await inertUserLists(parentId, newLists)
  } else {
    const newUserLists = toDBListInfo(userLists)
    arrPushByPosition(newUserLists, toDBListInfo(lists), position)
    newUserLists.forEach((list, index) => {
      list.position = index
    })
    await inertUserLists(parentId, newUserLists, true)
  }
  await initUserList(true)
}

// const queryParentListInfo = (id: UserListInfo['id']) => {
//   return queryUserListInfo(id)
// }
const getAllSubListIds = (id: NonNullable<UserListInfo['parent_id']>) => {
  // const targetInfo = userLists.find(l => l.id == id)
  // if (!targetInfo) return []
  // const parentId = `${targetInfo.parentId ?? 'null'}${SPLIT_CHAR.LIST_PARENT}`
  // return userLists.filter(l => l.parentId?.startsWith(parentId))
  const queue = filterUserLists(id).map((l) => l.id)
  const ids = [...queue]
  while (queue.length) {
    filterUserLists(queue.shift()!).forEach((l) => {
      const id = l.id
      ids.push(id)
      queue.push(id)
    })
  }
  return ids
}
/**
 * 批量删除列表
 * @param ids 列表ids
 */
const removeUserLists = async (ids: string[]) => {
  await initListInfo()
  const subIds = ids.map((id) => getAllSubListIds(id)).flat()
  const allIds = [...ids, ...subIds]
  await deleteUserLists(allIds)
  for (const id of allIds) if (musicLists.has(id)) musicLists.delete(id)
  await initUserList(true)
}

/**
 * 批量更新列表信息
 * @param lists 列表信息
 */
const updateUserLists = async (lists: AnyListen.List.MyListInfo[]) => {
  const dbList: UserListInfo[] = toDBListInfo(lists, 0)
  await updateUserListsFromDB(dbList)
  await initListInfo(true)
}

/**
 * 批量移动列表
 * @param id 新列表id
 * @param position 位置
 * @param ids 列表ids
 */
const moveUserList = async (toId: UserListInfo['parent_id'], position: number, ids: string[]) => {
  await initListInfo()
  const targetInfo = userLists.find((l) => l.id == toId)
  if (!targetInfo) throw new Error('to id not found')

  const targetList = filterUserLists(toId)

  const updateLists: AnyListen.List.UserListInfo[] = []
  const now = Date.now()
  let count = 0
  let step = 1 / userLists.length
  for (const info of userLists) {
    const idx = ids.indexOf(info.id)
    if (idx < 0) continue
    ids.splice(idx, 1)
    info.parentId = toId
    info.meta.posTime = now + count++ * step
    updateLists.push(info)
  }

  position = Math.min(targetList.length, position)

  arrPushByPosition(targetList, updateLists, position)
  await inertUserLists(toId, toDBListInfo(targetList), true)
  await initListInfo(true)
}

/**
 * 批量更新列表位置
 * @param position 列表位置
 * @param ids 列表ids
 */
const updateUserListsPosition = async (position: number, ids: string[]) => {
  if (!ids.length) return
  await initListInfo()
  const id = ids[0]
  const targetInfo = userLists.find((l) => l.id == id)
  if (!targetInfo) throw new Error(`${id} not found`)
  let targetLists = filterUserLists(targetInfo.parentId)
  const map = new Map<string, AnyListen.List.UserListInfo>()
  for (const item of targetLists) map.set(item.id, item)
  const updateLists: AnyListen.List.UserListInfo[] = []

  const now = Date.now()
  let i = 0
  let step = 1 / ids.length
  for (const id of ids) {
    const target = map.get(id)
    if (!target) continue
    target.meta.posTime = now + i++ * step
    updateLists.push(target)
    map.delete(id)
  }

  targetLists = targetLists.filter((l) => map.has(l.id))
  position = Math.min(targetLists.length, position)

  arrPushByPosition(targetLists, updateLists, position)
  await inertUserLists(targetInfo.parentId, toDBListInfo(targetLists), true)
  overwriteUserList(targetInfo.parentId, targetLists)
}

/**
 * 根据列表ID获取列表内歌曲
 * @param listId 列表ID
 * @returns 列表内歌曲
 */
const getListMusics = async (listId: string): Promise<AnyListen.Music.MusicInfo[]> => {
  let targetList: AnyListen.Music.MusicInfo[] | undefined = musicLists.get(listId)
  if (targetList == null) {
    targetList = (await queryMusicInfoByListId(listId)).map((info) => {
      return {
        id: info.id,
        name: info.name,
        singer: info.singer,
        isLocal: info.is_local == 1,
        interval: info.interval,
        meta: JSON.parse(info.meta),
      }
    })
    musicLists.set(listId, targetList)
  }

  return targetList
}

const updateSongCount = async (listId: string, count: number) => {
  await initUserList()
  const targetListInfo = (await getAllListInfo()).find((l) => l.id == listId)
  if (targetListInfo) targetListInfo.meta.songCount = count
}

const getListMusicsByIds = async (listId: string, ids: string[]) => {
  const list = musicLists.get(listId)
  if (!list) return []
  const idSet = new Set(ids)
  return list.filter((m) => idSet.has(m.id))
}

/**
 * 覆盖列表内的歌曲
 * @param listId 列表id
 * @param musicInfos 歌曲列表
 */
const musicOverwrite = async (listId: string, musicInfos: AnyListen.Music.MusicInfo[]) => {
  let targetList = await getListMusics(listId)
  await overwriteMusicInfo(listId, toDBMusicInfo(musicInfos, listId))
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (targetList) {
    targetList.splice(0, targetList.length)
    arrPush(targetList, musicInfos)
    await updateSongCount(listId, musicInfos.length)
  }
}

/**
 * 批量添加歌曲
 * @param listId 列表id
 * @param musicInfos 添加的歌曲信息
 * @param addMusicLocationType 添加在到列表的位置
 */
const musicsAdd = async (
  listId: string,
  musicInfos: AnyListen.Music.MusicInfo[],
  addMusicLocationType: AnyListen.AddMusicLocationType
) => {
  await initUserList()
  if (![LIST_IDS.DEFAULT, LIST_IDS.LOVE, LIST_IDS.LAST_PLAYED, ...userLists.map((l) => l.id)].includes(listId)) {
    throw new Error(`listId ${listId} not found`)
  }
  let targetList = await getListMusics(listId)

  const set = new Set<string>()
  for (const item of targetList) set.add(item.id)
  musicInfos = musicInfos.filter((item) => {
    if (set.has(item.id)) return false
    set.add(item.id)
    return true
  })

  switch (addMusicLocationType) {
    case 'top':
      await insertMusicInfoListAndRefreshOrder(
        toDBMusicInfo(musicInfos, listId),
        listId,
        toDBMusicInfo(targetList, listId, musicInfos.length)
      )
      arrUnshift(targetList, musicInfos)
      break
    case 'bottom':
    // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check, no-fallthrough
    default: {
      // 如果是添加到最后，那么取最后一个歌曲的原始位置 + 1 作为新歌曲的原始位置，否则新歌曲的原始位置为 position
      // 因为原始 pos 可能比 targetList.length 大，所以不能直接用 targetList.length 作为新歌曲的原始位置
      const order = targetList.length
        ? ((await getMusicInfoOrder(listId, targetList.at(-1)!.id))?.order ?? targetList.length) + 1
        : 0
      await insertMusicInfoList(toDBMusicInfo(musicInfos, listId, order))
      arrPush(targetList, musicInfos)
      break
    }
  }
  await updateSongCount(listId, targetList.length)
}

/**
 * 批量删除歌曲
 * @param listId 列表Id
 * @param ids 要删除歌曲的id
 */
const musicsRemove = async (listId: string, ids: string[]) => {
  let targetList = await getListMusics(listId)
  if (!targetList.length) return
  await removeMusicInfos(listId, ids)
  const idsSet = new Set<string>(ids)
  const newList = targetList.filter((mInfo) => !idsSet.has(mInfo.id))
  musicLists.set(listId, newList)
  await updateSongCount(listId, newList.length)
}

/**
 * 批量移动歌曲
 * @param fromId 源列表id
 * @param toId 目标列表id
 * @param musicInfos 添加的歌曲信息
 * @param addMusicLocationType 添加在到列表的位置
 */
const musicsMove = async (
  fromId: string,
  toId: string,
  musicInfos: AnyListen.Music.MusicInfo[],
  addMusicLocationType: AnyListen.AddMusicLocationType
) => {
  // moving within the same list is not a move, and the dedup below would strip
  // the entries while the removal still runs, deleting them instead
  if (fromId == toId) return
  let fromList = await getListMusics(fromId)
  let toList = await getListMusics(toId)

  const ids = musicInfos.map((musicInfo) => musicInfo.id)

  const listSet = new Set<string>()
  for (const item of toList) listSet.add(item.id)
  musicInfos = musicInfos.filter((item) => {
    if (listSet.has(item.id)) return false
    listSet.add(item.id)
    return true
  })

  switch (addMusicLocationType) {
    case 'top':
      await moveMusicInfoAndRefreshOrder(
        fromId,
        ids,
        toId,
        toDBMusicInfo(musicInfos, toId),
        toDBMusicInfo(toList, toId, musicInfos.length)
      )
      arrUnshift(toList, musicInfos)
      break
    case 'bottom':
    // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check, no-fallthrough
    default: {
      // 如果是添加到最后，那么取最后一个歌曲的原始位置 + 1 作为新歌曲的原始位置，否则新歌曲的原始位置为 position
      // 因为原始 pos 可能比 targetList.length 大，所以不能直接用 targetList.length 作为新歌曲的原始位置
      const order = toList.length ? ((await getMusicInfoOrder(toId, toList.at(-1)!.id))?.order ?? toList.length) + 1 : 0
      await moveMusicInfo(fromId, ids, toDBMusicInfo(musicInfos, toId, order))
      arrPush(toList, musicInfos)
      break
    }
  }

  const removedIds = new Set<string>(ids)
  const newFromList = fromList.filter((mInfo) => !removedIds.has(mInfo.id))
  musicLists.set(fromId, newFromList)
  await updateSongCount(fromId, newFromList.length)
  await updateSongCount(toId, toList.length)
}

/**
 * 批量更新歌曲信息
 * @param musicInfos 歌曲&列表信息
 */
const musicsUpdate = async (musicInfos: AnyListen.IPCList.ListActionMusicUpdate) => {
  await updateMusicInfos(
    musicInfos.map(({ id, musicInfo }) => {
      return {
        id: musicInfo.id,
        interval: musicInfo.interval,
        is_local: musicInfo.isLocal ? 1 : 0,
        list_id: id,
        name: musicInfo.name,
        singer: musicInfo.singer,
        meta: JSON.stringify(musicInfo.meta),
        order: 0,
      } satisfies MusicInfo
    })
  )
  for (const { id, musicInfo } of musicInfos) {
    const targetList = musicLists.get(id)
    if (targetList == null) continue
    const targetMusic = targetList.find((item) => item.id == musicInfo.id)
    if (!targetMusic) continue
    targetMusic.name = musicInfo.name
    targetMusic.singer = musicInfo.singer
    targetMusic.isLocal = musicInfo.isLocal
    targetMusic.interval = musicInfo.interval
    targetMusic.meta = musicInfo.meta
  }
}
const musicsUpdateLastPlayedList = async (musicInfos: AnyListen.IPCList.ListActionMusicUpdate) => {
  const notLastPlayedListInfos: AnyListen.IPCList.ListActionMusicUpdate = []
  const lastPlayedListMusicIds = new Map<string, boolean | undefined>()
  const list = await getListMusics(LIST_IDS.LAST_PLAYED)
  for (const musicInfo of list) lastPlayedListMusicIds.set(musicInfo.id, musicInfo.meta.unparsed)
  for (const info of musicInfos) {
    if (
      info.id !== LIST_IDS.LAST_PLAYED &&
      lastPlayedListMusicIds.has(info.musicInfo.id) &&
      lastPlayedListMusicIds.get(info.musicInfo.id)
    ) {
      notLastPlayedListInfos.push({
        musicInfo: info.musicInfo,
        id: LIST_IDS.LAST_PLAYED,
      })
    }
  }
  if (notLastPlayedListInfos.length) await musicsUpdate(notLastPlayedListInfos)
  return notLastPlayedListInfos
}

/**
 * 更新歌曲图片
 * @param listId 列表Id
 * @param musicId 歌曲Id
 * @param picUrl 图片Url
 */
const musicPicUpdate = async (listId: string, musicId: string, picUrl: string) => {
  let targetList = musicLists.get(listId)
  if (!targetList) {
    targetList = await getListMusics(listId)
    musicLists.set(listId, targetList)
  }
  const musicInfo = targetList.find((item) => item.id == musicId)
  if (!musicInfo) return
  musicInfo.meta.picUrl = picUrl
  await musicsUpdate([{ id: listId, musicInfo }])
  return musicInfo
}

/**
 * 更新歌曲基本信息
 * @param musicInfos 歌曲&列表信息
 */
const musicBaseInfosUpdate = async (listId: string, musicInfos: AnyListen.Music.MusicInfo[]) => {
  let targetList = musicLists.get(listId)
  if (!targetList) {
    targetList = await getListMusics(listId)
    musicLists.set(listId, targetList)
  }
  const infosMap = new Map<string, AnyListen.Music.MusicInfo>()
  for (const item of musicInfos) infosMap.set(item.id, item)
  let updatedInfos: AnyListen.Music.MusicInfo[] = []
  for (const targetInfo of targetList) {
    const musicInfo = infosMap.get(targetInfo.id)
    if (musicInfo) {
      musicInfo.meta.picUrl ||= targetInfo.meta.picUrl
      updatedInfos.push(musicInfo)
    }
  }
  await musicsUpdate(updatedInfos.map((musicInfo) => ({ id: listId, musicInfo })))
  return updatedInfos
}

/**
 * 清空列表内的歌曲
 * @param listId 列表Id
 */
const musicsClear = async (ids: string[]) => {
  await removeMusicInfoByListId(ids)
  for (const id of ids) {
    const targetList = musicLists.get(id)
    if (!targetList) continue
    targetList.splice(0, targetList.length)
    await updateSongCount(id, 0)
  }
}

/**
 * 批量更新歌曲位置
 * @param listId 列表id
 * @param position 新位置
 * @param ids 要更新位置的歌曲id
 */
const musicsPositionUpdate = async (listId: string, position: number, ids: string[]) => {
  let targetList = await getListMusics(listId)
  if (!targetList.length) return

  let newTargetList = [...targetList]

  const infos: AnyListen.Music.MusicInfo[] = []
  const map = new Map<string, AnyListen.Music.MusicInfo>()
  for (const item of newTargetList) map.set(item.id, item)
  const now = Date.now()
  let i = 0
  let step = 1 / ids.length
  for (const id of ids) {
    const target = map.get(id)
    if (!target) continue
    target.meta.posTime = now + i++ * step
    infos.push(target)
    map.delete(id)
  }
  newTargetList = newTargetList.filter((mInfo) => map.has(mInfo.id))
  arrPushByPosition(newTargetList, infos, Math.min(position, newTargetList.length))

  await updateMusicInfoOrder(
    listId,
    newTargetList.map((info, index) => {
      return {
        list_id: listId,
        music_id: info.id,
        order: index,
      } satisfies MusicInfoOrder
    })
  )
  await updateMusicInfos(toDBMusicInfo(infos, listId))
  musicLists.set(listId, newTargetList)
}

/**
 * 覆盖所有列表数据
 * @param myListData 完整列表数据
 */
const listDataOverwrite = async (myListData: AnyListen.List.ListDataFull) => {
  await initListInfo()
  const dbLists: UserListInfo[] = []
  const listData = { ...myListData }

  const dbMusicInfos: MusicInfo[] = [
    ...toDBMusicInfo(listData.defaultList.list, LIST_IDS.DEFAULT),
    ...toDBMusicInfo(listData.loveList.list, LIST_IDS.LOVE),
    ...(await queryMusicInfoByListId(LIST_IDS.LAST_PLAYED)),
    // ...toDBMusicInfo(listData.lastPlayList.list, LIST_IDS.LAST_PLAYED),
  ]
  const idxMap = new Map<string | null, number>()
  for (const { list, ...listInfo } of listData.userList) {
    let idx = idxMap.get(listInfo.parentId) ?? -1
    idx++
    idxMap.set(listInfo.parentId, idx)
    dbLists.push({
      id: listInfo.id,
      name: listInfo.name,
      parent_id: listInfo.parentId,
      type: listInfo.type,
      position: idx,
      meta: JSON.stringify(listInfo.meta),
    } satisfies UserListInfo)
    arrPush(dbMusicInfos, toDBMusicInfo(list, listInfo.id))
  }
  await overwriteListData(dbLists, dbMusicInfos)
  await updateUserListsFromDB(
    toDBListInfo(
      [listData.defaultList, listData.loveList].map(({ list, ...listInfo }) => {
        return listInfo
      })
    )
  )

  musicLists.clear()
  musicLists.set(LIST_IDS.DEFAULT, listData.defaultList.list)
  musicLists.set(LIST_IDS.LOVE, listData.loveList.list)
  // musicLists.set(LIST_IDS.LAST_PLAYED, listData.lastPlayList.list)
  for (const list of listData.userList) musicLists.set(list.id, list.list)

  await initListInfo(true)
}

/**
 * 检查音乐是否存在列表中
 * @param listId 列表id
 * @param musicInfoId 音乐id
 * @returns
 */
const checkListExistMusic = async (listId: string, musicInfoId: string): Promise<boolean> => {
  const musicInfo = await queryMusicInfoByListIdAndMusicInfoId(listId, musicInfoId)
  return musicInfo != null
}

/**
 * 获取所有存在该音乐的列表id
 * @param musicInfoId 音乐id
 * @returns
 */
const getMusicExistListIds = async (musicInfoId: string): Promise<string[]> => {
  const musicInfos = await queryMusicInfoByMusicInfoId(musicInfoId)
  return musicInfos.map((m) => m.list_id)
}

const getListInfos = async (ids: string[]): Promise<Array<AnyListen.List.MyListInfo | undefined>> => {
  if (!ids.length) return []
  const lists = await getAllListInfo()
  return ids.map((id) => lists.find((l) => l.id == id))
}

const getListsFirstMusics = async (ids: string[]) => {
  const lists: AnyListen.Music.MusicInfo[][] = []
  for (const id of ids) lists.push((await getListMusics(id)).slice(0, 4))
  return lists
}

const updateListSyncTime = async (listId: string, time: number) => {
  const targetLists = await getListInfos([listId])
  const targetList = targetLists[0]
  if (!targetList) throw new Error('list not found')
  targetList.meta = { ...targetList.meta, syncTime: time }
  await updateUserLists([targetList])
  return targetList
}

const getAllListData = async (): Promise<AnyListen.List.ListDataFull> => {
  await initListInfo()
  await initUserList()

  const lists = {
    defaultList: {
      ...defaultList!,
      list: await getListMusics(LIST_IDS.DEFAULT),
    },
    loveList: { ...loveList!, list: await getListMusics(LIST_IDS.LOVE) },
    userList: [] as AnyListen.List.UserListInfoFull[],
  }

  for (const list of userLists) {
    lists.userList.push({ ...list, list: await getListMusics(list.id) })
  }

  return buildListDataFull(lists)
}

const getAllListDataMD5 = async () => {
  return toMD5(JSON.stringify(await getAllListData()))
}

let operationQueue: Promise<void> = Promise.resolve()

const serialize = <Args extends unknown[], Result>(operation: (...args: Args) => Promise<Result>) => {
  return async (...args: Args): Promise<Result> => {
    const result = operationQueue.then(async () => operation(...args))
    operationQueue = result
      .catch(() => {
        defaultList = undefined
        userLists = []
        rawPoss.clear()
        musicLists.clear()
      })
      .then(() => undefined)
    return result
  }
}

const serializedGetAllUserLists = serialize(getAllUserLists)
const serializedGetUserListById = serialize(getUserListById)
const serializedGetUserLists = serialize(getUserLists)
const serializedCreateUserLists = serialize(createUserLists)
const serializedRemoveUserLists = serialize(removeUserLists)
const serializedUpdateUserLists = serialize(updateUserLists)
const serializedMoveUserList = serialize(moveUserList)
const serializedUpdateUserListsPosition = serialize(updateUserListsPosition)
const serializedGetListMusics = serialize(getListMusics)
const serializedGetListMusicsByIds = serialize(getListMusicsByIds)
const serializedMusicOverwrite = serialize(musicOverwrite)
const serializedMusicsAdd = serialize(musicsAdd)
const serializedMusicsRemove = serialize(musicsRemove)
const serializedMusicsMove = serialize(musicsMove)
const serializedMusicsUpdate = serialize(musicsUpdate)
const serializedMusicsUpdateLastPlayedList = serialize(musicsUpdateLastPlayedList)
const serializedMusicPicUpdate = serialize(musicPicUpdate)
const serializedMusicBaseInfosUpdate = serialize(musicBaseInfosUpdate)
const serializedMusicsClear = serialize(musicsClear)
const serializedMusicsPositionUpdate = serialize(musicsPositionUpdate)
const serializedListDataOverwrite = serialize(listDataOverwrite)
const serializedCheckListExistMusic = serialize(checkListExistMusic)
const serializedGetMusicExistListIds = serialize(getMusicExistListIds)
const serializedGetListInfos = serialize(getListInfos)
const serializedGetListsFirstMusics = serialize(getListsFirstMusics)
const serializedGetAllListData = serialize(getAllListData)
const serializedGetAllListDataMD5 = serialize(getAllListDataMD5)
const serializedUpdateListSyncTime = serialize(updateListSyncTime)

export {
  serializedGetAllUserLists as getAllUserLists,
  serializedGetUserListById as getUserListById,
  serializedGetUserLists as getUserLists,
  serializedCreateUserLists as createUserLists,
  serializedRemoveUserLists as removeUserLists,
  serializedUpdateUserLists as updateUserLists,
  serializedMoveUserList as moveUserList,
  serializedUpdateUserListsPosition as updateUserListsPosition,
  serializedGetListMusics as getListMusics,
  serializedGetListMusicsByIds as getListMusicsByIds,
  serializedMusicOverwrite as musicOverwrite,
  serializedMusicsAdd as musicsAdd,
  serializedMusicsRemove as musicsRemove,
  serializedMusicsMove as musicsMove,
  serializedMusicsUpdate as musicsUpdate,
  serializedMusicsUpdateLastPlayedList as musicsUpdateLastPlayedList,
  serializedMusicPicUpdate as musicPicUpdate,
  serializedMusicBaseInfosUpdate as musicBaseInfosUpdate,
  serializedMusicsClear as musicsClear,
  serializedMusicsPositionUpdate as musicsPositionUpdate,
  serializedListDataOverwrite as listDataOverwrite,
  serializedCheckListExistMusic as checkListExistMusic,
  serializedGetMusicExistListIds as getMusicExistListIds,
  serializedGetListInfos as getListInfos,
  serializedGetListsFirstMusics as getListsFirstMusics,
  serializedGetAllListData as getAllListData,
  serializedGetAllListDataMD5 as getAllListDataMD5,
  serializedUpdateListSyncTime as updateListSyncTime,
}
