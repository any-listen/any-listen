import { dateFormat } from '@any-listen/common/common'

import type { ListInfo } from '@/components/common/MusicList'
import { LIST_PIC_ICON } from '@/shared/constants'
import { sortListMusics } from '@/viewModules/musicLibrary/actions'

export const hasLibraryList = (
  listId: string,
  defaultLists: AnyListen.List.MyListInfo[],
  userLists: AnyListen.List.UserListInfo[],
  lastPlayList: AnyListen.List.MyLastPlayListInfo
) => {
  return (
    listId === lastPlayList.id || defaultLists.some((item) => item.id === listId) || userLists.some((item) => item.id === listId)
  )
}

export const buildActiveListInfo = (
  resourceList: AnyListen.Extension.ResourceList,
  info?: AnyListen.List.MyListInfo,
  listCover?: string | null
): ListInfo | undefined => {
  if (!info) return undefined
  switch (info.type) {
    case 'default':
    case 'general':
      return {
        id: info.id,
        name: info.name,
        createTime: info.type == 'default' ? '' : dateFormat(info.meta.createTime, 'Y-M-D'),
        playCount: info.meta.playCount,
        pic: info.type == 'default' ? '' : info.meta.pic || listCover || '',
        picIcon: LIST_PIC_ICON[info.id],
        type: info.type,
      } satisfies ListInfo
    case 'local':
      return {
        id: info.id,
        name: info.name,
        createTime: dateFormat(info.meta.createTime, 'Y-M-D'),
        playCount: info.meta.playCount,
        pic: info.meta.pic || listCover || '',
        type: info.type,
        listMeta: {
          deviceId: info.meta.deviceId,
        },
        getSortTimeFn() {
          return async (list, type) => {
            return sortListMusics(info.id, list, type)
          }
        },
      } satisfies ListInfo
    case 'online':
    case 'remote':
      return {
        id: info.id,
        name: info.name,
        createTime: dateFormat(info.meta.createTime, 'Y-M-D'),
        playCount: info.meta.playCount,
        pic: info.meta.pic || listCover || '',
        type: info.type,
        listMeta: {
          extensionId: info.meta.extensionId,
          source: info.meta.source,
        },
        getSortTimeFn() {
          if (
            info.type === 'remote' &&
            resourceList.listProvider.find((l) => l.extensionId === info.meta.extensionId && l.id === info.meta.source)
              ?.fileSortable
          ) {
            return async (list, type) => {
              return sortListMusics(info.id, list, type)
            }
          }
          return null
        },
      } satisfies ListInfo
  }
}
