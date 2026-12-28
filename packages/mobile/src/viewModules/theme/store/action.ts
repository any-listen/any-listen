import { themeEvent as themeServiceEvent } from '@/modules/theme'

import * as commit from './commit'
import { themeState } from './state'

export const setTheme = (theme: AnyListen.Theme) => {
  commit.updateTheme(theme)
  if (themeState.isPreview) return
  commit.setCurrentTheme({ themeColors: theme.config.themeColors, extInfo: theme.config.extInfo, isDark: theme.isDark })
}

export const themePreview = (
  colors: {
    themeColors: AnyListen.Theme['config']['themeColors']
    extInfo: AnyListen.Theme['config']['extInfo']
  } | null
) => {
  if (colors) {
    commit.setCurrentTheme({ themeColors: colors.themeColors, extInfo: colors.extInfo, isDark: themeState.theme.isDark })
    commit.setThemePreview(true)
  } else {
    commit.setCurrentTheme({
      themeColors: themeState.theme.config.themeColors,
      extInfo: themeState.theme.config.extInfo,
      isDark: themeState.theme.isDark,
    })
    commit.setThemePreview(false)
  }
}

export const registerRemoteThemeAction = () => {
  return themeServiceEvent.on('theme_change', setTheme)
}

export { getThemeList, getThemeSetting } from '@/modules/theme'
