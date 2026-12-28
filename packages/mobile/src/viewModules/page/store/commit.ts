import { LIST_IDS } from '@any-listen/common/constants'

import { pageEvent } from './event'
import { pageState, type InitState, type ScrollListToParams } from './state'

// export const setInited = (init: boolean) => {
//   appState.inited = init
//   appEvent.inited()
// }

// export const setShowLogin = (show: boolean) => {
//   appState.showLogin = show
//   appEvent.showLogin()
// }

export const setHeaderVisible = (visible: boolean) => {
  if (pageState.showHeader === visible) return
  pageState.showHeader = visible
  pageEvent.headerVisible(visible)
}

export const setPlaybarVisible = (visible: boolean) => {
  if (pageState.showPlaybar === visible) return
  pageState.showPlaybar = visible
  pageEvent.playbarVisible(visible)
}

export const setPlaybarPlaylistOpen = (open: boolean) => {
  if (pageState.playbarPlaylistOpen === open) return
  pageState.playbarPlaylistOpen = open
  pageEvent.playbarPlaylistOpen(open)
}

export const setPlaybarRect = (rect: InitState['playbarRect']) => {
  const current = pageState.playbarRect
  if (current.x === rect.x && current.y === rect.y && current.width === rect.width && current.height === rect.height) {
    return
  }
  pageState.playbarRect = { ...rect }
}

export const setHeaderBoxShadowOpacity = (opacity: number) => {
  const nextOpacity = Math.min(Math.max(opacity, 0), 1)
  if (pageState.headerBoxShadowOpacity === nextOpacity) return
  pageState.headerBoxShadowOpacity = nextOpacity
  pageEvent.headerBoxShadowOpacity(nextOpacity)
}

export const setHeaderNavExpanded = (expanded: boolean) => {
  if (pageState.headerNavExpanded === expanded) return
  pageState.headerNavExpanded = expanded
  pageEvent.headerNavExpanded(expanded)
}

export const setHeaderRect = (rect: InitState['headerRect']) => {
  const current = pageState.headerRect
  if (current.x === rect.x && current.y === rect.y && current.width === rect.width && current.height === rect.height) {
    return
  }
  pageState.headerRect = { ...rect }
}

export const setSearchInputActive = (active: boolean) => {
  if (pageState.searchInputActive === active) return
  pageState.searchInputActive = active
}

export const setSearchInputRect = (rect: InitState['searchInputRect']) => {
  const current = pageState.searchInputRect
  if (current.x === rect.x && current.y === rect.y && current.width === rect.width && current.height === rect.height) {
    return
  }
  pageState.searchInputRect = { ...rect }
}

export const blurSearchInput = () => {
  if (!pageState.searchInputActive) return
  pageEvent.searchInputBlur()
}

const setLibraryPrevSelectedListId = (id: string) => {
  if (pageState.libraryPrevSelectedListId === id) return
  pageState.libraryPrevSelectedListId = id
}

export const setLibrarySelectedListId = (id: string) => {
  if (id !== LIST_IDS.LAST_PLAYED) setLibraryPrevSelectedListId(id)
  if (pageState.librarySelectedListId === id) return
  pageState.librarySelectedListId = id
  pageEvent.librarySelectedListIdChanged(id)
}

export const switchToPrevLibraryList = () => {
  setLibrarySelectedListId(pageState.libraryPrevSelectedListId)
}

export const setLibraryMyListDrawerOpen = (open: boolean) => {
  if (pageState.libraryMyListDrawerOpen === open) return
  pageState.libraryMyListDrawerOpen = open
  pageEvent.libraryMyListDrawerOpen(open)
}

export const registerModal = () => {
  pageState.modalCount += 1
  pageEvent.modalCountChanged(pageState.modalCount)
  return () => {
    if (pageState.modalCount <= 0) return
    pageState.modalCount -= 1
    pageEvent.modalCountChanged(pageState.modalCount)
  }
}

export const setScrollListTo = (params: ScrollListToParams | null) => {
  pageState.scrollListTo = params ? { ...params } : null
}
