import { useSyncExternalStore } from 'react'

import { versionEvent } from './store/event'
import { versionState } from './store/state'

const subscribeVersionInfo = (callback: () => void) => versionEvent.on('updated', callback)
const getVersionInfoSnapshot = () => versionState.versionInfo
export const useVersionInfo = () => useSyncExternalStore(subscribeVersionInfo, getVersionInfoSnapshot)

const subscribeIgnoreVersion = (callback: () => void) => versionEvent.on('ignore_version_updated', callback)
const getIgnoreVersionSnapshot = () => versionState.ignoreVersion
export const useIgnoreVersion = () => useSyncExternalStore(subscribeIgnoreVersion, getIgnoreVersionSnapshot)

const subscribeDownloadProgress = (callback: () => void) => versionEvent.on('download_progress_updated', callback)
const getDownloadProgressSnapshot = () => versionState.progress
export const useDownloadProgress = () => useSyncExternalStore(subscribeDownloadProgress, getDownloadProgressSnapshot)
