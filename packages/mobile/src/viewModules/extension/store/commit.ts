import { compareVersions } from '@any-listen/common/common'

import { extensionEvent } from './event'
import { type InitState, extensionState } from './state'

export const setList = (list: AnyListen.Extension.Extension[]) => {
  extensionState.extensionList = [...list]
  extensionEvent.listChanged(true)
}

export const addExtension = (ext: AnyListen.Extension.Extension) => {
  extensionState.extensionList = [ext, ...extensionState.extensionList]
  extensionEvent.listChanged(true)
}

export const removeExtension = (id: string) => {
  const index = extensionState.extensionList.findIndex((ext) => ext.id == id)
  if (index < 0) return
  const newList = [...extensionState.extensionList]
  newList.splice(index, 1)
  extensionState.extensionList = newList
  extensionEvent.listChanged(true)
}

export const updateExtension = (ext: AnyListen.Extension.Extension) => {
  const index = extensionState.extensionList.findIndex((e) => e.id == ext.id)
  if (index < 0) return
  const newList = [...extensionState.extensionList]
  newList.splice(index, 1, ext)
  extensionState.extensionList = newList
  extensionEvent.listChanged(true)
}

export const setExtensionRuning = (id: string, loadTimestamp: number) => {
  const tagretExtIndex = extensionState.extensionList.findIndex((ext) => ext.id == id)
  if (tagretExtIndex < 0) return
  const tagretExt = extensionState.extensionList[tagretExtIndex]
  const newList = [...extensionState.extensionList]
  newList[tagretExtIndex] = {
    ...tagretExt,
    loaded: true,
    loadTimestamp,
    errorMessage: tagretExt.errorMessage ? '' : tagretExt.errorMessage,
  }
  extensionState.extensionList = newList
  extensionEvent.listChanged()
}

export const setExtensionEnabled = (id: string, enabled: boolean) => {
  const tagretExtIndex = extensionState.extensionList.findIndex((ext) => ext.id == id)
  if (tagretExtIndex < 0) return
  const tagretExt = extensionState.extensionList[tagretExtIndex]
  const newList = [...extensionState.extensionList]
  newList[tagretExtIndex] = enabled
    ? { ...tagretExt, enabled }
    : {
        ...tagretExt,
        enabled,
        loadTimestamp: 0,
        errorMessage: tagretExt.errorMessage ? '' : tagretExt.errorMessage,
      }
  extensionState.extensionList = newList
  extensionEvent.listChanged()
}

export const setExtensionStopped = (id: string) => {
  const tagretExtIndex = extensionState.extensionList.findIndex((ext) => ext.id == id)
  if (tagretExtIndex < 0) return
  const tagretExt = extensionState.extensionList[tagretExtIndex]
  const newList = [...extensionState.extensionList]
  newList[tagretExtIndex] = {
    ...tagretExt,
    loaded: false,
    loadTimestamp: 0,
    errorMessage: tagretExt.errorMessage ? '' : tagretExt.errorMessage,
  }
  extensionState.extensionList = newList
  extensionEvent.listChanged()
}

export const setExtensionError = (id: string, message: string) => {
  const tagretExtIndex = extensionState.extensionList.findIndex((ext) => ext.id == id)
  if (tagretExtIndex < 0) return
  const tagretExt = extensionState.extensionList[tagretExtIndex]
  const newList = [...extensionState.extensionList]
  newList[tagretExtIndex] = {
    ...tagretExt,
    loaded: false,
    errorMessage: message,
    loadTimestamp: 0,
  }
  extensionState.extensionList = newList
  extensionEvent.listChanged()
}

export const setCrash = (message: string | null) => {
  extensionState.crashMessage = message
  if (message != null) extensionEvent.crash(message)
}

export const setStatus = (status: InitState['status']) => {
  setCrash(null)
  extensionState.status = status
  extensionEvent.statusChanged(status)
}

export const setResourceList = (list: AnyListen.Extension.ResourceList) => {
  extensionState.resourceList = { ...list }
  extensionEvent.resourceListUpdated(list)
}

export const setOnlineExtension = (list: AnyListen.IPCExtension.RemoteOnlineListItem[]) => {
  const extMap = new Map<string, AnyListen.Extension.Extension>()
  for (const ext of extensionState.extensionList) extMap.set(ext.id, ext)

  extensionState.onlineExtensionList = list.map((item) => {
    const target = extMap.get(item.id)
    if (!target) return { ...item, installed: false, enabled: false, latest: false, currentVersion: '' }
    return {
      ...item,
      enabled: target.enabled,
      installed: true,
      latest: compareVersions(target.version, item.version) >= 0,
      currentVersion: target.version,
    }
  })
  extensionEvent.onlineExtensionListUpdated(extensionState.onlineExtensionList)
}

export const setNewVersionInfo = (info: AnyListen.IPCExtension.EventVersionInfoUpdated) => {
  extensionState.newVersionInfo = { ...info }
  extensionEvent.newVersionInfoUpdated(info)
}
