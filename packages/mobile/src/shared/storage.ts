import { Storage } from '@op-engineering/op-sqlite'

import { log } from '@/shared/log'

let storage: Storage | null = null
const STORAGE_NAME = 'app_storage'

export const LOCAL_STORE_KEYS = {
  windowInfo: 'window_info',
  updateDownloadFailedTip: 'update__download_failed_tip',
  updateCheckFailedTip: 'update__check_failed_tip',
  lastUsedCommands: 'last_used_commands',
  noviceGuideMyList: 'novice_guide_my_list',
  noviceGuidePlayerBar: 'novice_guide_player_bar',
} as const

export const getData = async <T = unknown>(key: string) => {
  storage ||= new Storage({ name: STORAGE_NAME })
  const value = await storage.getItem(key)
  if (value == null) return null
  try {
    return JSON.parse(value) as T
  } catch (error) {
    log.error('getData parse error', error)
    return null
  }
}

export const setData = async <T = unknown>(key: string, value: T) => {
  storage ||= new Storage({ name: STORAGE_NAME })
  try {
    await storage.setItem(key, JSON.stringify(value))
  } catch (error) {
    log.error('setData error', error)
  }
}

export const removeData = async (key: string) => {
  storage ||= new Storage({ name: STORAGE_NAME })
  await storage.removeItem(key)
}
