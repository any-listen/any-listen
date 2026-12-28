import { useCallback, useEffect, useSyncExternalStore } from 'react'

import { registerModal } from './store/commit'
import { pageEvent } from './store/event'
import { pageState } from './store/state'

const subscribeHeaderVisible = (callback: () => void) => pageEvent.on('headerVisible', callback)
const getHeaderVisibleSnapshot = () => pageState.showHeader
export const useHeaderVisible = () => useSyncExternalStore(subscribeHeaderVisible, getHeaderVisibleSnapshot)

const subscribePlaybarVisible = (callback: () => void) => pageEvent.on('playbarVisible', callback)
const getPlaybarVisibleSnapshot = () => pageState.showPlaybar
export const usePlaybarVisible = () => useSyncExternalStore(subscribePlaybarVisible, getPlaybarVisibleSnapshot)

const subscribePlaybarPlaylistOpen = (callback: () => void) => pageEvent.on('playbarPlaylistOpen', callback)
const getPlaybarPlaylistOpenSnapshot = () => pageState.playbarPlaylistOpen
export const usePlaybarPlaylistOpen = () => useSyncExternalStore(subscribePlaybarPlaylistOpen, getPlaybarPlaylistOpenSnapshot)

const subscribeModalCountChanged = (callback: () => void) => pageEvent.on('modalCountChanged', callback)
const getModalOpenSnapshot = () => pageState.modalCount > 0
export const useModalOpen = () => useSyncExternalStore(subscribeModalCountChanged, getModalOpenSnapshot)

export const useRegisterModal = (active: boolean) => {
  useEffect(() => {
    if (!active) return
    return registerModal()
  }, [active])
}

const subscribeHeaderNavExpanded = (callback: () => void) => pageEvent.on('headerNavExpanded', callback)
const getHeaderNavExpandedSnapshot = () => pageState.headerNavExpanded
export const useHeaderNavExpanded = () => useSyncExternalStore(subscribeHeaderNavExpanded, getHeaderNavExpandedSnapshot)

const subscribeLibrarySelectedListId = (callback: () => void) => pageEvent.on('librarySelectedListIdChanged', callback)
const getLibrarySelectedListId = () => pageState.librarySelectedListId

export const useLibrarySelectedListId = () => {
  return useSyncExternalStore(subscribeLibrarySelectedListId, getLibrarySelectedListId)
}

export const useLibraryIsListSelected = (id: string) => {
  return useSyncExternalStore(
    subscribeLibrarySelectedListId,
    useCallback(() => pageState.librarySelectedListId === id, [id])
  )
}
