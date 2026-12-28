import { useSyncExternalStore } from 'react'

import { useSettingValue } from '../setting/reactive'
import { themeEvent } from './store/event'
import { themeState } from './store/state'

const subscribe = (handleStoreChange: () => void) => themeEvent.on('updated', handleStoreChange)
const getThemeSnapshot = () => themeState.theme
export const useTheme = () => useSyncExternalStore(subscribe, getThemeSnapshot)

const getCurrentThemeSnapshot = () => themeState.currentTheme
const useCurrentTheme = () => useSyncExternalStore(subscribe, getCurrentThemeSnapshot)
export const useColors = () => useCurrentTheme().colors
export const useIsDark = () => useCurrentTheme().isDark

export const useTextShadow = () => {
  return useSettingValue('theme.fontShadow')
}
