import { filterFileName } from '@any-listen/common/utils'

import { joinFilePath, writeFile } from '@/shared/nativeModules/fileSystem'

const BOM = '\uFEFF'

const buildListData = (datas: AnyListen.List.ListDataFull) => {
  const lists: Array<AnyListen.List.MyDefaultListInfoFull | AnyListen.List.MyLoveListInfoFull | AnyListen.List.UserListInfoFull> =
    []
  lists.push(datas.loveList)
  lists.push(datas.defaultList)
  for (const l of datas.userList) lists.push(l)
  return lists
}

const formatMusicText = (musicInfo: AnyListen.Music.MusicInfo) => {
  return `${musicInfo.name}  ${musicInfo.singer}  ${musicInfo.meta.albumName || ''}`
}

const filterStr = (str: string) => {
  if (!str) return ''
  str = str.replace(/"/g, '""')
  if (str.includes(',')) str = `"${str}"`
  return str
}

const formatMusicCSV = (musicInfo: AnyListen.Music.MusicInfo) => {
  return `${filterStr(musicInfo.name)},${filterStr(musicInfo.singer)},${filterStr(musicInfo.meta.albumName || '')}`
}

/**
 * 导出列表到 txt 文件
 * @param savePath 保存路径
 * @param datas 列表数据
 * @param isMerge 是否合并
 */
export const exportPlayListToText = async (savePath: string, datas: AnyListen.List.ListDataFull, isMerge: boolean) => {
  const lists = buildListData(datas)
  if (isMerge) {
    const content = lists.map((l) => l.list.map(formatMusicText).join('\n')).join('\n\n')
    await writeFile(savePath, `${BOM}${content}`)
    return
  }
  for (const list of lists) {
    const content = list.list.map(formatMusicText).join('\n')
    await writeFile(joinFilePath(savePath, `any-listen_list_${filterFileName(list.name)}.txt`), `${BOM}${content}`)
  }
}

/**
 * 导出列表到 CSV 文件
 * @param savePath 保存路径
 * @param datas 列表数据
 * @param isMerge 是否合并
 * @param header 表头名称
 */
export const exportPlayListToCSV = async (
  savePath: string,
  datas: AnyListen.List.ListDataFull,
  isMerge: boolean,
  header: string
) => {
  const lists = buildListData(datas)
  if (isMerge) {
    const content = lists.map((l) => l.list.map(formatMusicCSV).join('\n')).join('\n')
    await writeFile(savePath, `${BOM}${header}${content}`)
    return
  }
  for (const list of lists) {
    const content = list.list.map(formatMusicCSV).join('\n')
    await writeFile(joinFilePath(savePath, `any-listen_list_${filterFileName(list.name)}.csv`), `${BOM}${header}${content}`)
  }
}
