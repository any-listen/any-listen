import { STORE_NAMES } from '@any-listen/common/constants'
import { isUrl } from '@any-listen/common/utils'
import themes from '@any-listen/theme/index.json'
import chinaInk from '@any-listen/theme/theme_images/china_ink.jpg'
import jqbg from '@any-listen/theme/theme_images/jqbg.jpg'
import landingMoon from '@any-listen/theme/theme_images/landingMoon.png'
import myzcbg from '@any-listen/theme/theme_images/myzcbg.jpg'
import xnkl from '@any-listen/theme/theme_images/xnkl.png'

import { appState } from '@/app'
import { joinPath } from '@/shared/nativeModules/fileSystem'
import { getData, setData } from '@/shared/storage'

export const BG_IMAGES = {
  'china_ink.jpg': chinaInk,
  'jqbg.jpg': jqbg,
  'landingMoon.png': landingMoon,
  'myzcbg.jpg': myzcbg,
  'xnkl.png': xnkl,
} as const

let userThemes: AnyListen.Theme[]
export const getAllThemes = async () => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition, require-atomic-updates
  userThemes ??= (await getData<AnyListen.Theme[]>(STORE_NAMES.THEME)) ?? []
  return {
    themes,
    userThemes,
    dataPath: joinPath(appState.dataPath, 'theme_images'),
  }
}

export const saveTheme = async (theme: AnyListen.Theme) => {
  const targetTheme = userThemes.find((t) => t.id === theme.id)
  if (targetTheme) Object.assign(targetTheme, theme)
  else userThemes.push(theme)
  await setData(STORE_NAMES.THEME, userThemes)
}

export const removeTheme = async (id: string) => {
  const index = userThemes.findIndex((t) => t.id === id)
  if (index < 0) return
  userThemes.splice(index, 1)
  await setData(STORE_NAMES.THEME, userThemes)
}

const copyTheme = (theme: AnyListen.Theme): AnyListen.Theme => {
  return {
    ...theme,
    config: {
      ...theme.config,
      extInfo: { ...theme.config.extInfo },
      themeColors: { ...theme.config.themeColors },
    },
  }
}

const builtInBgImageRxp = /^url\(\.\/theme_images\/(.+)\)$/
const getBuiltInBgImage = (bgImage: string) => {
  if (!bgImage || bgImage == 'none') return
  const match = builtInBgImageRxp.exec(bgImage)
  if (!match) return
  return BG_IMAGES[match[1] as keyof typeof BG_IMAGES]
}
export const getTheme = async (): Promise<AnyListen.Theme> => {
  // fs.promises.readdir()
  const shouldUseDarkColors = appState.shouldUseDarkColors
  let themeId =
    appState.appSetting['theme.id'] == 'auto'
      ? shouldUseDarkColors
        ? // appState.appSetting['theme.darkId']
          'black'
        : appState.appSetting['theme.lightId']
      : appState.appSetting['theme.id']
  // themeId = 'naruto'
  // themeId = 'pink'
  // themeId = 'black'
  let theme = themes.find((theme) => theme.id == themeId)
  if (theme) {
    const bgImage = getBuiltInBgImage(theme.config.extInfo['--background-image'])
    if (bgImage) {
      theme = copyTheme(theme)
      theme.config.extInfo['--background-image'] = bgImage as unknown as string
    }
  } else {
    userThemes = (await getData<AnyListen.Theme[]>(STORE_NAMES.THEME)) ?? []
    theme = userThemes.find((theme) => theme.id == themeId)
    if (theme) {
      theme = copyTheme(theme)
      const backgroundImage = theme.config.extInfo['--background-image']
      theme.config.extInfo['--background-image'] = isUrl(backgroundImage)
        ? backgroundImage
        : joinPath(appState.dataPath, 'theme_images', backgroundImage)
    } else {
      themeId = appState.appSetting['theme.id'] == 'auto' && shouldUseDarkColors ? 'black' : 'green'
      theme = themes.find((theme) => theme.id == themeId)!
      const bgImage = getBuiltInBgImage(theme.config.extInfo['--background-image'])
      if (bgImage) {
        theme = copyTheme(theme)
        theme.config.extInfo['--background-image'] = bgImage as unknown as string
      }
    }
  }

  // const colors: Record<string, string> = {
  //   ...theme.config.themeColors,
  //   ...theme.config.extInfo,
  // }

  return theme
}
