import { useEffect } from 'react'
import { StatusBar as RNStatusBar } from 'react-native'

import { setNavigationBarAppearance } from '@/shared/nativeModules/app'
import { useIsDark } from '@/viewModules/theme/reactive'

const StatusBar = function () {
  const isDark = useIsDark()
  const statusBarStyle = isDark ? 'light-content' : 'dark-content'

  useEffect(() => {
    void setNavigationBarAppearance(isDark).catch(() => {})
  }, [isDark])

  return <RNStatusBar animated barStyle={statusBarStyle} />
}

StatusBar.currentHeight = RNStatusBar.currentHeight ?? 0
StatusBar.setBarStyle = RNStatusBar.setBarStyle

export default StatusBar
