import { navigate } from '@/navigation/navigate'
import { navigationRef } from '@/navigation/ref'
import { ONLINE_SCREEN, ONLINE_SONGLIST_DETAIL_SCREEN, ONLINE_TOPSONGS_DETAIL_SCREEN } from '@/navigation/screenNames'
import { navigationState } from '@/navigation/state'

import type { OnlineSearchType, OnlineViewType } from '../shared'
import { updateOnlineState } from './commit'

export const selectOnlineViewType = (viewType: OnlineViewType) => {
  updateOnlineState({
    viewType,
    searchType: null,
    sourceId: null,
    query: '',
    page: 1,
    songlistTag: '',
    songlistSort: '',
  })
}

export const selectOnlineSearchType = (searchType: OnlineSearchType) => {
  updateOnlineState({ searchType, page: 1 })
}

export const selectOnlineSource = (sourceId: string) => {
  updateOnlineState({
    sourceId,
    page: 1,
    songlistTag: '',
    songlistSort: '',
  })
}

export const selectOnlinePage = (page: number) => {
  if (!Number.isFinite(page) || page < 1) return
  updateOnlineState({ page: Math.floor(page) })
}

export const selectOnlineSonglistTag = (tag: string) => {
  updateOnlineState({ songlistTag: tag, page: 1 })
}

export const selectOnlineSonglistSort = (sort: string) => {
  updateOnlineState({ songlistSort: sort, page: 1 })
}

export const openOnlineSearch = (keyword: string) => {
  const text = keyword.trim()
  if (!text) {
    if (navigationState.currentRoute === ONLINE_SCREEN) updateOnlineState({ query: '', page: 1 })
    return
  }
  updateOnlineState({ viewType: 'search', query: text, page: 1 })
  if (navigationState.currentRoute !== ONLINE_SCREEN) navigate(ONLINE_SCREEN)
}

export const openOnlineSonglistDetail = (params: { id: string; sid: string }) => {
  navigate(ONLINE_SONGLIST_DETAIL_SCREEN, params)
}

export const openOnlineSonglistItem = (item: { id: string }, sid: string) => {
  openOnlineSonglistDetail({ id: item.id, sid })
}

export const openOnlineTopSongsDetail = (params: { id: string; sid: string; date?: string }) => {
  navigate(ONLINE_TOPSONGS_DETAIL_SCREEN, params)
}

export const openOnlineTopSongsItem = (item: { id: string }, sid: string) => {
  openOnlineTopSongsDetail({ id: item.id, sid })
}

export const backFromOnlineDetail = () => {
  if (navigationRef.isReady() && navigationRef.canGoBack()) {
    navigationRef.goBack()
    return
  }
  navigate(ONLINE_SCREEN)
}
