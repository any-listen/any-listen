import { getSourceId } from '@any-listen/common/tools'

export const onlineViewTypes = ['search', 'songlist', 'topSongs', 'album', 'singer'] as const
export type OnlineViewType = (typeof onlineViewTypes)[number]

export const onlineViewResourceMap = {
  search: ['musicSearch', 'songlistSearch', 'albumSearch', 'singerSearch'],
  songlist: ['songlist'],
  topSongs: ['topSongs'],
  album: ['album'],
  singer: ['singer'],
} as const satisfies Record<OnlineViewType, readonly AnyListen.Extension.ResourceAction[]>

export const onlineSearchTypes = ['music', 'songlist', 'album', 'singer'] as const
export type OnlineSearchType = (typeof onlineSearchTypes)[number]

export const onlineSearchTypeActionMap = {
  music: 'musicSearch',
  songlist: 'songlistSearch',
  album: 'albumSearch',
  singer: 'singerSearch',
} as const satisfies Record<OnlineSearchType, AnyListen.Extension.ResourceAction>

export type OnlineSource = AnyListen.IPCResource.SourceItem

export const buildOnlineSourceList = (list: readonly AnyListen.Extension.ResourceItem[] | undefined): OnlineSource[] => {
  if (!list?.length) return []
  return list.map((source) => ({
    ...source,
    sId: getSourceId(source),
  }))
}
