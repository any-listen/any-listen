import type { SvgComponent } from '@/components/base/Icon'

export interface ListMetaInfo {
  extensionId: string
  source: string
  [key: string]: unknown
}

interface ListInfoBase<T extends 'default' | AnyListen.List.UserListType> {
  id: string
  name: string
  pic?: string
  desc?: string
  count?: number
  playCount?: number
  createTime?: string
  picIcon?: SvgComponent
  saveable?: boolean
  type: T
  getSortTimeFn?: () => ((list: AnyListen.Music.MusicInfo[], type: AnyListen.List.SortFileType) => Promise<string[]>) | null
}

interface ListInfoLocal extends ListInfoBase<'local'> {
  listMeta: {
    deviceId: string
  }
}

interface ListInfoRemote extends ListInfoBase<'remote'> {
  listMeta: ListMetaInfo
}

interface ListInfoOnline extends ListInfoBase<'online'> {
  listMeta: ListMetaInfo
}

export type ListInfo = ListInfoBase<'default' | 'general'> | ListInfoLocal | ListInfoRemote | ListInfoOnline

export interface MusicListHandle {
  setScrollPosition: (position: number, animate?: boolean) => void
  setScrollIndex: (index: number, animate?: boolean) => void
  getScrollPosition: () => number
}
