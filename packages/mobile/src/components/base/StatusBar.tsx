import { StatusBar as RNStatusBar } from 'react-native'

import { useIsDark } from '@/viewModules/theme/reactive'

const StatusBar = function () {
  const isDark = useIsDark()
  const statusBarStyle = isDark ? 'light-content' : 'dark-content'
  return <RNStatusBar animated barStyle={statusBarStyle} />
}

StatusBar.currentHeight = RNStatusBar.currentHeight ?? 0
StatusBar.setBarStyle = RNStatusBar.setBarStyle

export default StatusBar
