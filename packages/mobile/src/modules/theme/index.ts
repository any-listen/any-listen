import { appEvent, appState, getIsDefaultSettingInitialized } from '@/app'
import { showSimpleModal } from '@/components/apis/dialog'
import { i18n } from '@/i18n'
import { setAppIcon } from '@/shared/nativeModules/app'

import { getAllThemes, getTheme, removeTheme as removeThemeData, saveTheme as saveThemeData } from './data'
import { themeEvent } from './event'
import { themeState } from './state'

export const initTheme = async () => {
  Object.assign(themeState, await getTheme())
  const watchConfigKeys: Array<keyof AnyListen.AppSettingMobile> = ['theme.id', 'theme.lightId', 'theme.darkId']
  appEvent.on('updated_config', async (keys) => {
    let requireUpdate = false
    for (const key of keys) {
      if (watchConfigKeys.includes(key)) {
        requireUpdate = true
        break
      }
    }
    if (requireUpdate) {
      const theme = await getTheme()
      if (theme.id == themeState.id) return
      Object.assign(themeState, theme)
      themeEvent.theme_change(themeState)
    }
    if (keys.includes('theme.icon.id')) {
      void setAppIcon(appState.appSetting['theme.icon.id'])
    }
  })
  appEvent.on('system_theme_change', async () => {
    if (appState.appSetting['theme.id'] == 'auto') {
      const theme = await getTheme()
      if (theme.id == themeState.id) return
      Object.assign(themeState, theme)
      themeEvent.theme_change(themeState)
    }
  })
  appEvent.on('inited', async () => {
    if (getIsDefaultSettingInitialized() && appState.appSetting['theme.icon.id'] == 'new_year') {
      await showSimpleModal(i18n.t('theme.new_year_theme_tip'), {
        confirmBtn: i18n.t('confirm_button_text'),
      })
    }
    void setAppIcon(appState.appSetting['theme.icon.id'])
  })
}

export const getThemeSetting = () => {
  return themeState
}

export const getThemeList = async () => {
  return getAllThemes()
}

export const saveTheme = async (theme: AnyListen.Theme) => {
  await saveThemeData(theme)
  themeEvent.theme_list_change(await getAllThemes())
}

export const removeTheme = async (id: string) => {
  await removeThemeData(id)
  themeEvent.theme_list_change(await getAllThemes())
}

export { themeEvent, themeState }
