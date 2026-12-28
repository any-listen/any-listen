import { themeEvent } from './event'
import { buildThemeColors, themeState } from './state'

export const updateTheme = (theme: AnyListen.Theme) => {
  themeState.theme = { ...theme }
}

export const setCurrentTheme = (theme: {
  themeColors: AnyListen.Theme['config']['themeColors']
  extInfo: AnyListen.Theme['config']['extInfo']
  isDark: boolean
}) => {
  themeState.currentTheme = {
    colors: buildThemeColors(theme.themeColors, theme.extInfo, theme.isDark),
    isDark: theme.isDark,
  }
  themeEvent.updated(themeState.currentTheme)
}

export const setThemePreview = (preview: boolean) => {
  themeState.isPreview = preview
}
