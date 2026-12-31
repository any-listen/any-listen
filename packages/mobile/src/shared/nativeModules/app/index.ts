import { AppState } from 'react-native'
import { NativeEventEmitter } from 'react-native'

import type { NativeWindowSize } from './NativeApp'
import NativeApp from './NativeApp'
import type { AppIcon } from './types'

const appEmitter = new NativeEventEmitter()
const SCREEN_STATE_EVENT = 'AppScreenState'
const WINDOW_SIZE_EVENT = 'AppWindowSize'

export const exitApp = NativeApp.exitApp
export const getSupportedAbis = NativeApp.getSupportedAbis
export const installApk = NativeApp.installApk
export const screenkeepAwake = NativeApp.screenkeepAwake

export const getDeviceName = NativeApp.getDeviceName
export const isNotificationsEnabled = NativeApp.isNotificationsEnabled

const waitForForeground = async (openSettings: () => Promise<boolean>, check: () => Promise<boolean>) =>
  new Promise<boolean>((resolve) => {
    let settled = false
    let timeout: ReturnType<typeof setTimeout>
    const finish = (result: boolean) => {
      if (settled) return
      settled = true
      subscription.remove()
      clearTimeout(timeout)
      resolve(result)
    }
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return
      clearTimeout(timeout)
      timeout = setTimeout(() => {
        void check()
          .then(finish)
          .catch(() => finish(false))
      }, 500)
    })
    timeout = setTimeout(() => finish(false), 60_000)
    void openSettings()
      .then((opened) => {
        if (!opened) finish(false)
      })
      .catch(() => finish(false))
  })

export const requestNotificationPermission = async () =>
  waitForForeground(NativeApp.openNotificationPermissionActivity, isNotificationsEnabled)

export const shareText = NativeApp.shareText

export const getSystemLocale = async () => {
  const locale = await NativeApp.getSystemLocale()
  return locale.toLowerCase()
}

export const onScreenStateChange = (handler: (state: 'ON' | 'OFF') => void): (() => void) => {
  const subscription = appEmitter.addListener(SCREEN_STATE_EVENT, (state: unknown) => {
    if (state === 'ON' || state === 'OFF') handler(state)
  })
  return () => subscription.remove()
}

export const getWindowSize = NativeApp.getWindowSize
export const getStoredThemeDark = NativeApp.getStoredThemeDark
export const setNavigationBarAppearance = NativeApp.setNavigationBarAppearance

export type { AppIcon } from './types'
/** Switches the launcher icon between the default icon and the bundled alternate icon sets. */
export const setAppIcon = async (icon: AppIcon) => NativeApp.setAppIcon(icon)

export const onWindowSizeChange = (handler: (size: NativeWindowSize) => void): (() => void) => {
  const subscription = appEmitter.addListener(WINDOW_SIZE_EVENT, (size: unknown) => {
    if (!size || typeof size !== 'object') return
    const candidate = size as { width?: unknown; height?: unknown; rawWidth?: unknown; rawHeight?: unknown; scale?: unknown }
    if (typeof candidate.width !== 'number' || typeof candidate.height !== 'number' || typeof candidate.scale !== 'number') return
    handler({
      width: candidate.width,
      height: candidate.height,
      rawWidth: typeof candidate.rawWidth === 'number' ? candidate.rawWidth : candidate.width,
      rawHeight: typeof candidate.rawHeight === 'number' ? candidate.rawHeight : candidate.height,
      scale: candidate.scale,
    })
  })
  return () => subscription.remove()
}

export const isIgnoringBatteryOptimization = NativeApp.isIgnoringBatteryOptimization
export const handleRequestIgnoreBatteryOptimization = NativeApp.handleRequestIgnoreBatteryOptimization

export const requestIgnoreBatteryOptimization = async () =>
  waitForForeground(handleRequestIgnoreBatteryOptimization, isIgnoringBatteryOptimization)

/** Returns the combined internal and external app cache size in bytes. */
export const getAppCacheSize = NativeApp.getAppCacheSize
/** Removes the contents of the internal and external app cache directories. */
export const clearAppCache = NativeApp.clearAppCache
