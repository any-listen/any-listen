import { useSyncExternalStore } from 'react'

import { syncEvent } from './store/event'
import { syncState } from './store/state'

const subscribe = (onStoreChange: () => void) => syncEvent.on('webdavSyncStatus', onStoreChange)

const getSnapshot = () => syncState.webdav

export const useWebDAVSyncState = () => useSyncExternalStore(subscribe, getSnapshot)

export const useWebDAVSyncStatus = () => useWebDAVSyncState().status
