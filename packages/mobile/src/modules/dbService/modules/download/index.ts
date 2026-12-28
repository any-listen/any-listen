import { arrPush, arrUnshift } from '@any-listen/common/common'

import { clearDownloadList, deleteDownloadList, inertDownloadList, queryDownloadList, updateDownloadList } from './dbHelper'
import type { DownloadMusicInfo } from './statements'

let list: AnyListen.Download.ListItem[]

const toDBDownloadInfo = (musicInfos: AnyListen.Download.ListItem[], offset = 0): DownloadMusicInfo[] => {
  return musicInfos.map((info, index) => {
    return {
      id: info.id,
      isComplate: info.isComplate ? 1 : 0,
      status: info.status,
      statusText: info.statusText,
      progress_downloaded: info.downloaded,
      progress_total: info.total,
      url: info.metadata.url,
      quality: info.metadata.quality,
      ext: info.metadata.ext,
      fileName: info.metadata.fileName,
      filePath: info.metadata.filePath,
      musicInfo: JSON.stringify(info.metadata.musicInfo),
      position: offset + index,
    }
  })
}

const initDownloadList = async () => {
  list = (await queryDownloadList()).map((item) => {
    const musicInfo = JSON.parse(item.musicInfo) as AnyListen.Music.MusicInfoOnline
    return {
      id: item.id,
      isComplate: item.isComplate == 1,
      status: item.status,
      statusText: item.statusText,
      downloaded: item.progress_downloaded,
      total: item.progress_total,
      progress: item.progress_total ? parseInt((item.progress_downloaded / item.progress_total).toFixed(2)) * 100 : 0,
      speed: '',
      writeQueue: 0,
      metadata: {
        musicInfo,
        url: item.url,
        quality: item.quality,
        ext: item.ext,
        fileName: item.fileName,
        filePath: item.filePath,
      },
    }
  })
}

const ensureDownloadList = async () => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!list) await initDownloadList()
}

/**
 * 获取下载列表
 * @returns 下载列表
 */
const getDownloadList = async (): Promise<AnyListen.Download.ListItem[]> => {
  await ensureDownloadList()
  return list
}

/**
 * 添加下载歌曲信息
 * @param downloadInfos url信息
 */
const downloadInfoSave = async (
  downloadInfos: AnyListen.Download.ListItem[],
  addMusicLocationType: AnyListen.AddMusicLocationType
) => {
  await ensureDownloadList()
  if (addMusicLocationType == 'top') {
    let newList = [...list]
    arrUnshift(newList, downloadInfos)
    await inertDownloadList(
      toDBDownloadInfo(downloadInfos),
      newList.slice(downloadInfos.length).map((info, index) => {
        return { id: info.id, position: downloadInfos.length + index }
      })
    )
    // eslint-disable-next-line require-atomic-updates
    list = newList
  } else {
    await inertDownloadList(toDBDownloadInfo(downloadInfos, list.length), [])
    arrPush(list, downloadInfos)
  }
}

/**
 * 批量更新列表信息
 * @param lists 列表信息
 */
const downloadInfoUpdate = async (lists: AnyListen.Download.ListItem[]) => {
  await updateDownloadList(toDBDownloadInfo(lists))
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (list) {
    for (const item of lists) {
      const index = list.findIndex((info) => info.id === item.id)
      if (index < 0) continue
      list.splice(index, 1, item)
    }
  }
}

/**
 * 删除下载列表
 * @param ids 歌曲id
 */
const downloadInfoRemove = async (ids: string[]) => {
  await deleteDownloadList(ids)
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (list) {
    const idSet = new Set<string>(ids)
    list = list.filter((task) => !idSet.has(task.id))
  }
}

/**
 * 清空下载列表
 */
const downloadInfoClear = async () => {
  await clearDownloadList()
  list = []
}

let operationQueue: Promise<void> = Promise.resolve()

const serialize = <Args extends unknown[], Result>(operation: (...args: Args) => Promise<Result>) => {
  return async (...args: Args): Promise<Result> => {
    const result = operationQueue.then(async () => operation(...args))
    operationQueue = result.then(() => undefined).catch(() => undefined)
    return result
  }
}

const serializedGetDownloadList = serialize(getDownloadList)
const serializedDownloadInfoSave = serialize(downloadInfoSave)
const serializedDownloadInfoUpdate = serialize(downloadInfoUpdate)
const serializedDownloadInfoRemove = serialize(downloadInfoRemove)
const serializedDownloadInfoClear = serialize(downloadInfoClear)

export {
  serializedGetDownloadList as getDownloadList,
  serializedDownloadInfoSave as downloadInfoSave,
  serializedDownloadInfoUpdate as downloadInfoUpdate,
  serializedDownloadInfoRemove as downloadInfoRemove,
  serializedDownloadInfoClear as downloadInfoClear,
}
