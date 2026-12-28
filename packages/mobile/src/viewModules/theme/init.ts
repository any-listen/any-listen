import { appEvent } from '@/app'

import { getThemeSetting, registerRemoteThemeAction, setTheme } from './store/action'

const init = async () => {
  const theme = getThemeSetting()
  setTheme(theme)
}

export const initTheme = () => {
  appEvent.on('inited', () => {
    registerRemoteThemeAction()

    void init()
  })
}
