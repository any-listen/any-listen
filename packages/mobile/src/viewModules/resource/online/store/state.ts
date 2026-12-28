import type { OnlineSearchType, OnlineViewType } from '../shared'

export interface InitState {
  viewType: OnlineViewType | null
  searchType: OnlineSearchType | null
  sourceId: string | null
  query: string
  page: number
  songlistTag: string
  songlistSort: string
}

export const onlineState: InitState = {
  viewType: null,
  searchType: null,
  sourceId: null,
  query: '',
  page: 1,
  songlistTag: '',
  songlistSort: '',
}
