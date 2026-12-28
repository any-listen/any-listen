/* eslint-disable @typescript-eslint/naming-convention */
import { arrPush, arrPushByPosition } from '@any-listen/common/common'

import {
  clearList,
  deleteInfo,
  inertInfo,
  overrideList,
  queryList,
  updateInfo,
  updatePlayedInfo,
  updatePositionInfo,
} from './dbHelper'
import type { ListMusicInfo, PlayedInfo } from './statements'

let playList: AnyListen.Player.PlayMusicInfo[] | null = null
let rawPoss = new Map<string, number>()

const setPlayList = (list: AnyListen.Player.PlayMusicInfo[]) => {
  playList = list
}

const sourceMap: Record<number, AnyListen.Player.SourceType> = {
  0: 'local',
  1: 'songlist',
  2: 'topSongs',
  3: 'search',
  4: 'album',
}
const sourceMapReverse = Object.fromEntries(Object.entries(sourceMap).map(([k, v]) => [v, Number(k)])) as Record<
  AnyListen.Player.SourceType,
  number
>

const toDBList = (list: AnyListen.Player.PlayMusicInfo[], offset = 0): ListMusicInfo[] => {
  return list.map((info, index) => {
    return {
      ...info.musicInfo,
      is_local: Number(info.musicInfo.isLocal),
      meta: JSON.stringify(info.musicInfo.meta),

      item_id: info.itemId,
      list_id: info.listId,
      played: Number(info.played),
      play_later: Number(info.playLater),
      position: offset + index,

      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      source: sourceMapReverse[info.source] ?? 0,
    }
  })
}

const rebuildPosInfo = (
  list: Array<{
    item_id: string
    position: number
  }>
) => {
  rawPoss.clear()
  for (const info of list) rawPoss.set(info.item_id, info.position)
}

const initListInfo = async (force = false) => {
  if (playList && !force) return
  let list = (await queryList()).sort((a, b) => a.position - b.position)
  const parsedList: AnyListen.Player.PlayMusicInfo[] = []
  rawPoss.clear()
  for (const info of list) {
    const { item_id, position, list_id, source, play_later, played, is_local, meta, ...mInfo } = info
    rawPoss.set(item_id, position)
    parsedList.push({
      musicInfo: {
        ...mInfo,
        isLocal: is_local == 1,
        meta: JSON.parse(meta),
      },
      itemId: item_id,
      listId: list_id,
      source: sourceMap[source] ?? 'local',
      played: played == 1,
      playLater: play_later == 1,
    })
  }
  setPlayList(parsedList)
}

/**
 * 获取播放列表
 * @param id 歌曲id
 * @returns 播放列表
 */
const getPlayList = async (): Promise<AnyListen.Player.PlayMusicInfo[]> => {
  await initListInfo()
  return playList!
}

/**
 * 覆盖播放列表
 */
const playListOverride = async (newList: AnyListen.Player.PlayMusicInfo[]) => {
  let list = toDBList(newList)
  await overrideList(list)
  playList = newList
  rebuildPosInfo(list)
}

/**
 * 批量添加歌曲
 * @param position 位置
 * @param list 信息
 */
const playListAdd = async (position: number, list: AnyListen.Player.PlayMusicInfo[]) => {
  await initListInfo()
  if (position < 0 || position >= playList!.length) {
    const pos = playList!.length ? (rawPoss.get(playList!.at(-1)!.itemId) ?? playList!.length) + 1 : 0
    const newLists: ListMusicInfo[] = toDBList(list, pos)
    await inertInfo(newLists)
    playList = arrPush(playList!, list)
    for (const info of newLists) rawPoss.set(info.item_id, info.position)
  } else {
    const newUserLists = toDBList([...playList!])
    arrPushByPosition(newUserLists, toDBList(list, 0), position)
    newUserLists.forEach((list, index) => {
      list.position = index
    })
    await overrideList(newUserLists)
    arrPushByPosition(playList!, list, position)
    rebuildPosInfo(newUserLists)
  }
}

/**
 * 批量删除
 * @param ids ids
 */
const playListRemove = async (ids: string[]) => {
  await initListInfo()
  await deleteInfo(ids)
  playList = playList!.filter((l) => !ids.includes(l.itemId))
  for (const id of ids) rawPoss.delete(id)
}

/**
 * 批量更新歌曲信息
 * @param list 信息
 */
const playListUpdate = async (info: AnyListen.Player.PlayMusicInfo[]) => {
  await initListInfo()
  const musicMap = new Map<string, AnyListen.Player.PlayMusicInfo>()
  for (const music of info) musicMap.set(music.itemId, music)
  const updateInfos: AnyListen.Player.PlayMusicInfo[] = []
  const infos = playList!.filter((i) => {
    const update = musicMap.has(i.itemId)
    if (update) updateInfos.push(i)
    return update
  })
  if (!infos.length) return
  const dbList: ListMusicInfo[] = toDBList(updateInfos, 0)
  await updateInfo(dbList)
  for (const oInfo of infos) {
    const info = musicMap.get(oInfo.itemId)!
    oInfo.musicInfo.name = info.musicInfo.name
    oInfo.musicInfo.singer = info.musicInfo.singer
    oInfo.musicInfo.isLocal = info.musicInfo.isLocal
    oInfo.musicInfo.interval = info.musicInfo.interval
    oInfo.musicInfo.meta = info.musicInfo.meta
  }
}

/**
 * 批量更新播放状态
 * @param position 位置
 * @param ids ids
 */
const playListUpdatePlayed = async (played: boolean, ids: string[]) => {
  await initListInfo()
  const dbPlayed = Number(played)
  await updatePlayedInfo(ids.map((id) => ({ item_id: id, played: dbPlayed })))
  for (const info of playList!) {
    if (ids.includes(info.itemId)) info.played = played
  }
}

/**
 * 批量更新播放状态
 * @param position 位置
 * @param ids ids
 */
const playListUpdatePlayedAll = async (played: boolean) => {
  await initListInfo()
  const dbPlayed = Number(played)
  let update = false
  let dbList: PlayedInfo[] = []
  for (const info of playList!) {
    if (info.played == played) continue
    update ||= true
    dbList.push({ item_id: info.itemId, played: dbPlayed })
  }
  if (!update) return
  await updatePlayedInfo(dbList)
  for (const info of playList!) {
    info.played = played
  }
}

/**
 * 批量更新位置
 * @param position 位置
 * @param ids ids
 */
const playListUpdatePosition = async (position: number, ids: string[]) => {
  await initListInfo()
  const newList = [...playList!]

  const updateInfos: AnyListen.Player.PlayMusicInfo[] = []

  for (let i = newList.length - 1; i >= 0; i--) {
    if (ids.includes(newList[i].itemId)) {
      const list = newList.splice(i, 1)[0]
      updateInfos.push(list)
    }
  }
  position = Math.min(newList.length, position)

  arrPushByPosition(newList, updateInfos, position)
  const posList = newList.map((l, i) => ({ item_id: l.itemId, position: i }))
  await updatePositionInfo(posList)
  setPlayList(newList)
  rebuildPosInfo(posList)
}

/**
 * 清空播放列表
 */
const playListClear = async () => {
  if (playList && !playList.length) return
  await clearList()
  setPlayList([])
  rawPoss.clear()
}

let operationQueue: Promise<void> = Promise.resolve()

const serialize = <Args extends unknown[], Result>(operation: (...args: Args) => Promise<Result>) => {
  return async (...args: Args): Promise<Result> => {
    const result = operationQueue.then(async () => operation(...args))
    operationQueue = result.then(() => undefined).catch(() => undefined)
    return result
  }
}

const serializedGetPlayList = serialize(getPlayList)
const serializedPlayListOverride = serialize(playListOverride)
const serializedPlayListAdd = serialize(playListAdd)
const serializedPlayListRemove = serialize(playListRemove)
const serializedPlayListUpdate = serialize(playListUpdate)
const serializedPlayListUpdatePlayed = serialize(playListUpdatePlayed)
const serializedPlayListUpdatePlayedAll = serialize(playListUpdatePlayedAll)
const serializedPlayListUpdatePosition = serialize(playListUpdatePosition)
const serializedPlayListClear = serialize(playListClear)

export {
  serializedGetPlayList as getPlayList,
  serializedPlayListOverride as playListOverride,
  serializedPlayListAdd as playListAdd,
  serializedPlayListRemove as playListRemove,
  serializedPlayListUpdate as playListUpdate,
  serializedPlayListUpdatePlayed as playListUpdatePlayed,
  serializedPlayListUpdatePlayedAll as playListUpdatePlayedAll,
  serializedPlayListUpdatePosition as playListUpdatePosition,
  serializedPlayListClear as playListClear,
}
