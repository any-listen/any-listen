import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

import { extI18n, extI18nMessageChangedEvent } from './i18n'
import { extensionEvent } from './store/event'
import { extensionState } from './store/state'

export const useExtensionI18nVersion = () => {
  const [version, setVersion] = useState(0)
  useEffect(() => {
    return extI18nMessageChangedEvent.on(() => {
      setVersion((prev) => prev + 1)
    })
  }, [])
  return version
}

const subscribeStatusChanged = (callback: () => void) => extensionEvent.on('statusChanged', callback)
const getExtensionStatusSnapshot = () => extensionState.status
export const useExtensionStatus = () => useSyncExternalStore(subscribeStatusChanged, getExtensionStatusSnapshot)

const subscribeListChanged = (callback: () => void) => extensionEvent.on('listChanged', callback)
const subscribeResourceListUpdated = (callback: () => void) => extensionEvent.on('resourceListUpdated', callback)
const subscribeOnlineExtensionListUpdated = (callback: () => void) => extensionEvent.on('onlineExtensionListUpdated', callback)
const subscribeNewVersionInfoUpdated = (callback: () => void) => extensionEvent.on('newVersionInfoUpdated', callback)

let extensionListSnapshot: {
  source: AnyListen.Extension.Extension[]
  list: AnyListen.Extension.Extension[]
} | null = null
const getExtensionListSnapshot = () => {
  const source = extensionState.extensionList
  if (extensionListSnapshot?.source === source) return extensionListSnapshot.list
  const list = source.filter((ext) => !ext.internal)
  extensionListSnapshot = { source, list }
  return list
}
export const useExtensionList = () => useSyncExternalStore(subscribeListChanged, getExtensionListSnapshot)

export const useExtensionById = (id: string) => {
  const getSnapshot = useCallback(() => extensionState.extensionList.find((ext) => !ext.internal && ext.id === id), [id])
  return useSyncExternalStore(subscribeListChanged, getSnapshot)
}

const getResourceListSnapshot = () => extensionState.resourceList
export const useResourceList = () => useSyncExternalStore(subscribeResourceListUpdated, getResourceListSnapshot)

const getOnlineExtensionListSnapshot = () => extensionState.onlineExtensionList
export const useOnlineExtensionList = () =>
  useSyncExternalStore(subscribeOnlineExtensionListUpdated, getOnlineExtensionListSnapshot)

const getExtensionNewVersionNum = () => Object.keys(extensionState.newVersionInfo).length
export const useExtensionNewVersionNum = () => useSyncExternalStore(subscribeNewVersionInfoUpdated, getExtensionNewVersionNum)

const getExtensionError = () => extensionState.extensionList.some((ext) => !!ext.errorMessage)
export const useExtensionError = () => useSyncExternalStore(subscribeListChanged, getExtensionError)

export const useExtensionLatestVersion = (ext: string) => {
  const getSnapshot = useCallback(() => !extensionState.newVersionInfo[ext], [ext])
  return useSyncExternalStore(subscribeNewVersionInfoUpdated, getSnapshot)
}

const buildCommands = (resourceList: AnyListen.Extension.ResourceList): AnyListen.Extension.Command[] => {
  return resourceList.commands
    .filter((c) => !c.hidden)
    .map((cmd) => {
      return {
        ...cmd,
        name: extI18n.t(cmd.extensionId, cmd.name),
        description: cmd.description ? extI18n.t(cmd.extensionId, cmd.description) : undefined,
        extensionName: extI18n.t(cmd.extensionId, cmd.extensionName),
      }
    })
}
let extensionCommandsSnapshot: {
  resourceList: AnyListen.Extension.ResourceList
  message: Record<string, string>
  list: AnyListen.Extension.Command[]
} | null = null
const getExtensionCommandsSnapshot = () => {
  const resourceList = extensionState.resourceList
  const message = extI18n.message
  if (extensionCommandsSnapshot?.resourceList === resourceList && extensionCommandsSnapshot.message === message) {
    return extensionCommandsSnapshot.list
  }
  const list = buildCommands(resourceList)
  extensionCommandsSnapshot = { resourceList, message, list }
  return list
}
const subscribeExtensionCommands = (callback: () => void) => {
  const unsub = extensionEvent.on('resourceListUpdated', callback)
  const unsub2 = extI18nMessageChangedEvent.on(callback)
  return () => {
    unsub()
    unsub2()
  }
}
export const useExtensionCommands = () => useSyncExternalStore(subscribeExtensionCommands, getExtensionCommandsSnapshot)
