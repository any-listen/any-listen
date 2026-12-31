import type { TurboModule } from 'react-native'
import { TurboModuleRegistry } from 'react-native'

export interface NativeWindowSize {
  width: number
  height: number
  rawWidth: number
  rawHeight: number
  scale: number
}

export interface Spec extends TurboModule {
  exitApp: () => Promise<void>
  getSupportedAbis: () => Promise<string[]>
  installApk: (filePath: string) => Promise<void>
  screenkeepAwake: (keepAwake: boolean) => Promise<void>
  getDeviceName: () => Promise<string>
  isNotificationsEnabled: () => Promise<boolean>
  openNotificationPermissionActivity: () => Promise<boolean>
  shareText: (shareTitle: string, title: string, text: string) => Promise<void>
  getSystemLocale: () => Promise<string>
  getWindowSize: () => NativeWindowSize
  getStoredThemeDark: () => boolean
  setNavigationBarAppearance: (isDark: boolean) => Promise<void>
  setAppIcon: (icon: string) => Promise<void>
  isIgnoringBatteryOptimization: () => Promise<boolean>
  handleRequestIgnoreBatteryOptimization: () => Promise<boolean>
  getAppCacheSize: () => Promise<number>
  clearAppCache: () => Promise<void>
}

export default TurboModuleRegistry.getEnforcing<Spec>('AppModule')
