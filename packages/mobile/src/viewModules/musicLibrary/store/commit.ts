import { arrPush, arrPushByPosition, arrUnshift } from '@any-listen/common/common'
import { LIST_IDS } from '@any-listen/common/constants'

import { workers } from '@/worker'

import { musicLibraryEvent } from './event'
import { musicLibraryState } from './state'

const EMPTY_USER_LISTS: AnyListen.List.UserListInfo[] = []

export const getSubUserLists = (parentId: AnyListen.List.ParentId) => {
  return musicLibraryState.userListsMap.get(parentId) ?? EMPTY_USER_LISTS
}

export const userListExist = (id: string) => {
  switch (id) {
    case LIST_IDS.DEFAULT:
    case LIST_IDS.LOVE:
    case LIST_IDS.LAST_PLAYED:
      return true
    default:
      return musicLibraryState.userLists.some((u) => u.id == id)
  }
}

export const setUserListInited = (inited: boolean) => {
  musicLibraryState.userListInited = inited
  musicLibraryEvent.userListInited()
}

export const initUserLists = (info: Omit<AnyListen.List.MyAllList, 'lastPlayList'>) => {
  musicLibraryState.loveList = info.loveList
  musicLibraryState.defaultList = info.defaultList
  setUserLists(info.userList)
  const changedSubList = new Set<AnyListen.List.ParentId>()
  const changedIds = getAllList().map((l) => {
    changedSubList.add(l.parentId)
    return l.id
  })
  musicLibraryEvent.listChanged(changedIds)
  musicLibraryEvent.listSubListChanged(Array.from(changedSubList))
  setUserListInited(true)
}

const buildUserListMap = (lists: AnyListen.List.UserListInfo[]) => {
  const userListsMap = new Map<AnyListen.List.ParentId, AnyListen.List.UserListInfo[]>()
  for (const l of lists) {
    let list = userListsMap.get(l.parentId)
    if (!list) userListsMap.set(l.parentId, (list = []))
    list.push(l)
  }
  return userListsMap
}

export const setUserLists = (lists: AnyListen.List.UserListInfo[]) => {
  const nextLists = [...lists]
  musicLibraryState.userLists = nextLists
  musicLibraryState.userListsMap = buildUserListMap(nextLists)
  return nextLists
}

export const setMusicList = (listId: string, musicList: AnyListen.Music.MusicInfo[]) => {
  const allMusicList = new Map(musicLibraryState.allMusicList)
  allMusicList.set(listId, musicList)
  musicLibraryState.allMusicList = allMusicList
  return musicList
}

export const getAllList = () => {
  return [
    musicLibraryState.defaultList,
    musicLibraryState.loveList,
    musicLibraryState.lastPlayList,
    ...musicLibraryState.userLists,
  ]
}

const createUserList = (info: AnyListen.List.UserListInfo, position: number) => {
  const targetList = [...getSubUserLists(info.parentId)]
  if (position < 0 || position >= targetList.length) {
    targetList.push(info)
  } else {
    targetList.splice(position, 0, info)
  }
  const userListsMap = new Map(musicLibraryState.userListsMap)
  userListsMap.set(info.parentId, targetList)
  musicLibraryState.userListsMap = userListsMap
  musicLibraryState.userLists = Array.from(userListsMap.values()).flat()
}

const updateDefaultListInfo = <
  T extends AnyListen.List.MyDefaultListInfo | AnyListen.List.MyLoveListInfo | AnyListen.List.MyLastPlayListInfo,
>(
  list: T,
  meta:
    | AnyListen.List.UserListInfoByGeneralMeta
    | AnyListen.List.UserListInfoByLocalMeta
    | AnyListen.List.UserListInfoByOnlineMeta
): T => ({
  ...list,
  meta: {
    ...list.meta,
    playCount: meta.playCount,
    updateTime: meta.updateTime,
    desc: meta.desc,
    songCount: meta.songCount,
    pic: meta.pic,
  },
})
const updateList = ({ name, id, meta }: AnyListen.List.MyListInfo) => {
  switch (id) {
    case musicLibraryState.defaultList.id:
      musicLibraryState.defaultList = updateDefaultListInfo(musicLibraryState.defaultList, meta)
      break
    case musicLibraryState.loveList.id:
      musicLibraryState.loveList = updateDefaultListInfo(musicLibraryState.loveList, meta)
      break
    case musicLibraryState.lastPlayList.id:
      musicLibraryState.lastPlayList = updateDefaultListInfo(musicLibraryState.lastPlayList, meta)
      break
    default: {
      const idx = musicLibraryState.userLists.findIndex((l) => l.id == id)
      if (idx < 0) return
      const targetList = musicLibraryState.userLists[idx]
      const nextInfo = { ...targetList, name, meta: { ...targetList.meta, ...meta } } as AnyListen.List.UserListInfo
      const newList = [...musicLibraryState.userLists]
      newList[idx] = nextInfo
      musicLibraryState.userLists = newList
      const prevBucket = musicLibraryState.userListsMap.get(targetList.parentId)
      const nextBucket = prevBucket ? prevBucket.map((l) => (l.id == id ? nextInfo : l)) : [nextInfo]
      const userListsMap = new Map(musicLibraryState.userListsMap)
      userListsMap.set(targetList.parentId, nextBucket)
      musicLibraryState.userListsMap = userListsMap
      break
    }
  }
}
const getAllSubListIds = (id: NonNullable<AnyListen.List.UserListInfo['parentId']>) => {
  const queue = getSubUserLists(id).map((l) => l.id)
  const ids = [...queue]
  while (queue.length) {
    getSubUserLists(queue.shift()!).forEach((l) => {
      const id = l.id
      ids.push(id)
      queue.push(id)
    })
  }
  return ids
}

export const listDataOverwrite = ({ defaultList, loveList, userList }: AnyListen.List.ListDataFull) => {
  musicLibraryState.allMusicList = new Map()

  const { list: defList, ...defInfo } = defaultList
  setMusicList(LIST_IDS.DEFAULT, defList)
  const { list: lovList, ...lovInfo } = loveList
  setMusicList(LIST_IDS.LOVE, lovList)

  const newUserList = userList.map(({ list, ...listInfo }) => {
    setMusicList(listInfo.id, list)
    return listInfo
  })

  initUserLists({
    defaultList: defInfo,
    loveList: lovInfo,
    userList: newUserList,
  })
  musicLibraryEvent.listMusicChanged(Array.from(musicLibraryState.allMusicList.keys()))
}

export const userListCreate = (info: AnyListen.List.UserListInfo, position: number) => {
  const targetList = getSubUserLists(info.parentId)
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!targetList) throw new Error('parent list not found')
  if (targetList.some((item) => item.id == info.id)) throw new Error('duplicate list id')
  createUserList(info, position)
  musicLibraryEvent.listSubListChanged([info.parentId])
}

export const userListsRemove = (ids: string[]) => {
  const changedListIds: string[] = []
  const changedSubListIds = new Set<AnyListen.List.ParentId>()
  const subIds = ids.map((id) => getAllSubListIds(id)).flat()
  const allIds = [...ids, ...subIds]
  const listInfoMap = new Map(musicLibraryState.userLists.map((l) => [l.id, l]))
  const removeIdSet = new Set<string>()
  const removeMusicIds: string[] = []
  for (const id of allIds) {
    if (removeIdSet.has(id)) continue
    const info = listInfoMap.get(id)
    if (!info) continue
    removeIdSet.add(id)
    changedSubListIds.add(info.parentId)
    changedSubListIds.add(id)
    changedListIds.push(id)
    // if (changeId != null) changedIds.push(changeId)
    // TODO
    // removeListPosition(id)
    // removeListUpdateInfo(id)
    if (musicLibraryState.allMusicList.has(id)) removeMusicIds.push(id)
  }
  if (removeMusicIds.length) {
    const allMusicList = new Map(musicLibraryState.allMusicList)
    for (const id of removeMusicIds) allMusicList.delete(id)
    musicLibraryState.allMusicList = allMusicList
  }
  if (removeIdSet.size) {
    setUserLists(musicLibraryState.userLists.filter((l) => !removeIdSet.has(l.id)))
  }

  musicLibraryEvent.listSubListChanged(Array.from(changedSubListIds))
  musicLibraryEvent.listMusicChanged(changedListIds)
}

export const userListsUpdate = (listInfos: AnyListen.List.MyListInfo[], sync?: boolean) => {
  if (!listInfos.length) return
  const changedIds: string[] = []
  const changedSubListIds = new Set<AnyListen.List.ParentId>()
  for (const info of listInfos) {
    updateList(info)
    changedIds.push(info.id)
    changedSubListIds.add(info.parentId)
  }
  musicLibraryEvent.listChanged(changedIds)
  musicLibraryEvent.listSubListChanged(Array.from(changedSubListIds))
}

export const userListMove = (toId: AnyListen.List.ParentId, position: number, ids: string[]) => {
  const targetInfo = musicLibraryState.userLists.find((l) => l.id == toId)
  if (!targetInfo) throw new Error('to id not found')
  const changedSubListIds = new Set<AnyListen.List.ParentId>([targetInfo.id])

  const moveIdSet = new Set(ids)
  const now = Date.now()
  const step = 1 / musicLibraryState.userLists.length
  let count = 0
  const updateLists: AnyListen.List.UserListInfo[] = []
  const nextLists: AnyListen.List.UserListInfo[] = []
  for (const info of musicLibraryState.userLists) {
    if (!moveIdSet.has(info.id)) {
      nextLists.push(info)
      continue
    }
    changedSubListIds.add(info.parentId)
    const movedInfo = {
      ...info,
      parentId: toId,
      meta: { ...info.meta, posTime: now + count++ * step },
    } as AnyListen.List.UserListInfo
    updateLists.push(movedInfo)
  }
  const targetList = getSubUserLists(toId).filter((l) => !moveIdSet.has(l.id))
  arrPushByPosition(targetList, updateLists, Math.min(position, targetList.length))

  const userListsMap = buildUserListMap(nextLists)
  userListsMap.set(toId, targetList)
  musicLibraryState.userListsMap = userListsMap
  musicLibraryState.userLists = Array.from(userListsMap.values()).flat()

  musicLibraryEvent.listSubListChanged(Array.from(changedSubListIds))
}

export const userListsUpdatePosition = (position: number, ids: string[]) => {
  let newUserLists = [...musicLibraryState.userLists]
  if (!newUserLists.length) return

  // console.log(position, ids)

  const updateLists: AnyListen.List.UserListInfo[] = []

  // const targetItem = list[position]
  const map = new Map<string, AnyListen.List.UserListInfo>()
  for (const item of newUserLists) map.set(item.id, item)
  const now = Date.now()
  for (const id of ids) {
    const listInfo = map.get(id)
    if (!listInfo) continue
    updateLists.push({ ...listInfo, meta: { ...listInfo.meta, posTime: now } } as AnyListen.List.UserListInfo)
    map.delete(id)
  }
  newUserLists = newUserLists.filter((mInfo) => map.has(mInfo.id))
  arrPushByPosition(newUserLists, updateLists, Math.min(position, newUserLists.length))

  setUserLists(newUserLists)

  musicLibraryEvent.listSubListChanged([newUserLists[0].parentId])
}

// export const userListsUpdatePlayCount = (id: string, count?: number) => {
//   const targetList = getAllList().find(l => l.id === id)
//   if (!targetList) return

//   if (count == null) targetList.meta.playCount++
//   else targetList.meta.playCount = count
// }

export const listMusicOverwrite = (listId: string, musicInfos: AnyListen.Music.MusicInfo[]) => {
  const isExist = musicLibraryState.allMusicList.has(listId)
  setMusicList(listId, musicInfos)
  if (isExist) musicLibraryEvent.listMusicChanged([listId])
}

export const listMusicClear = (ids: string[]) => {
  const changedIds: string[] = []
  for (const id of ids) {
    const list = musicLibraryState.allMusicList.get(id)
    if (!list?.length) continue
    setMusicList(id, [])
    changedIds.push(id)
  }
  if (changedIds.length) musicLibraryEvent.listMusicChanged(changedIds)
}

export const listMusicAdd = (
  id: string,
  musicInfos: AnyListen.Music.MusicInfo[],
  addMusicLocationType: AnyListen.AddMusicLocationType
) => {
  const targetList = musicLibraryState.allMusicList.get(id)
  if (!targetList) return id == musicLibraryState.loveList.id ? [id] : []

  const listSet = new Set<string>()
  for (const item of targetList) listSet.add(item.id)
  musicInfos = musicInfos.filter((item) => {
    if (listSet.has(item.id)) return false
    listSet.add(item.id)
    return true
  })
  const nextList = [...targetList]
  switch (addMusicLocationType) {
    case 'top':
      arrUnshift(nextList, musicInfos)
      break
    case 'bottom':
    // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check, no-fallthrough
    default:
      arrPush(nextList, musicInfos)
      break
  }
  setMusicList(id, nextList)

  musicLibraryEvent.listMusicChanged([id])
}

export const listMusicMove = (
  fromId: string,
  toId: string,
  musicInfos: AnyListen.Music.MusicInfo[],
  addMusicLocationType: AnyListen.AddMusicLocationType
) => {
  listMusicRemove(
    fromId,
    musicInfos.map((musicInfo) => musicInfo.id)
  )
  listMusicAdd(toId, musicInfos, addMusicLocationType)
}

export const listMusicRemove = (listId: string, ids: string[]) => {
  const targetList = musicLibraryState.allMusicList.get(listId)
  if (!targetList) return listId == musicLibraryState.loveList.id ? [listId] : []

  const idsSet = new Set<string>(ids)
  const newList = targetList.filter((mInfo) => !idsSet.has(mInfo.id))
  setMusicList(listId, newList)

  musicLibraryEvent.listMusicChanged([listId])
}

export const listMusicUpdateInfo = (musicInfos: AnyListen.IPCList.ListActionMusicUpdate) => {
  const updateList = new Map<string, AnyListen.Music.MusicInfo[]>()
  const changedLists = new Map<string, AnyListen.Music.MusicInfo[]>()
  for (const { id, musicInfo } of musicInfos) {
    const sourceList = changedLists.get(id) ?? musicLibraryState.allMusicList.get(id)
    if (!sourceList) continue
    const index = sourceList.findIndex((l) => l.id == musicInfo.id)
    if (index < 0) continue
    let targetList = changedLists.get(id)
    if (!targetList) {
      targetList = [...sourceList]
      changedLists.set(id, targetList)
    }
    const info: AnyListen.Music.MusicInfo = { ...targetList[index] }
    Object.assign(info, {
      name: musicInfo.name,
      singer: musicInfo.singer,
      interval: musicInfo.interval,
      meta: musicInfo.meta,
    })
    targetList[index] = info
    let list = updateList.get(id)
    if (!list) {
      list = []
      updateList.set(id, list)
    }
    list.push(info)
  }
  if (changedLists.size) {
    const allMusicList = new Map(musicLibraryState.allMusicList)
    for (const [id, list] of changedLists) allMusicList.set(id, list)
    musicLibraryState.allMusicList = allMusicList
  }
  musicLibraryEvent.listMusicUpdated(updateList)
  // musicLibraryEvent.listMusicChanged(Array.from(updateList.keys()))
}

export const listMusicUpdatePosition = async (listId: string, position: number, ids: string[]) => {
  const targetList = musicLibraryState.allMusicList.get(listId)
  if (!targetList) return listId == musicLibraryState.loveList.id ? [listId] : []

  // const infos = Array(ids.length)
  // for (let i = targetList.length; i--;) {
  //   const item = targetList[i]
  //   const index = ids.indexOf(item.id)
  //   if (index < 0) continue
  //   infos.splice(index, 1, targetList.splice(i, 1)[0])
  // }
  // targetList.splice(Math.min(position, targetList.length - 1), 0, ...infos)

  // console.time('ts')

  const list = await workers.main.createSortedList(targetList, position, ids)
  setMusicList(listId, list)
  // console.timeEnd('ts')
  musicLibraryEvent.listMusicChanged([listId])
}

export const initFetchingListStatus = (ids: string[]) => {
  if (!ids.length) return
  const fetchingListStatus = { ...musicLibraryState.fetchingListStatus }
  for (const id of ids) {
    fetchingListStatus[id] = true
  }
  musicLibraryState.fetchingListStatus = fetchingListStatus
  for (const id of ids) {
    musicLibraryEvent.fetchingListStatusUpdated(id, true)
  }
}

export const setFetchingListStatus = (id: string, status: boolean) => {
  if (musicLibraryState.fetchingListStatus[id] === status) return
  musicLibraryState.fetchingListStatus = { ...musicLibraryState.fetchingListStatus, [id]: status }
  musicLibraryEvent.fetchingListStatusUpdated(id, status)
}

export const setListCover = (listId: string, cover?: string | null) => {
  const listCoverMap = new Map(musicLibraryState.listCoverMap)
  listCoverMap.set(listId, cover)
  musicLibraryState.listCoverMap = listCoverMap
  musicLibraryEvent.listCoverUpdated(listId, cover)
}
export const clearListCover = (id?: string) => {
  if (!id) {
    if (!musicLibraryState.listCoverMap.size) return
    musicLibraryState.listCoverMap = new Map()
    return
  }
  if (!musicLibraryState.listCoverMap.has(id)) return
  const listCoverMap = new Map(musicLibraryState.listCoverMap)
  listCoverMap.delete(id)
  musicLibraryState.listCoverMap = listCoverMap
}
