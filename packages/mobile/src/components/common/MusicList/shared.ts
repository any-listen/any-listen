import { appState } from '@/app'

import type { ListInfo, ListMetaInfo } from './type'

export const STICKY_HEADER_FADE_OFFSET = 24

export const getListMetaInfo = (listInfo: ListInfo): ListMetaInfo | undefined => {
  switch (listInfo.type) {
    case 'default':
    case 'general':
    case 'local':
      return undefined
    default:
      return listInfo.listMeta
  }
}

export interface MusicMenuAvailability {
  canMoveTo: boolean
  canRemove: boolean
  removeDisabled: boolean
}

export const getMusicMenuAvailability = (listInfo: ListInfo, source: AnyListen.Player.SourceType): MusicMenuAvailability => {
  const local = source === 'local'
  const localList = listInfo.type === 'local'
  const deviceId = localList ? listInfo.listMeta.deviceId : null
  return {
    canMoveTo: local && !localList,
    canRemove: local,
    removeDisabled: deviceId != null && deviceId != appState.machineId,
  }
}
