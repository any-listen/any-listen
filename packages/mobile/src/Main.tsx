import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native'
import { useCallback } from 'react'
import { StyleSheet, View, type GestureResponderEvent } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import Notify from './components/apis/notify/App'
import Portal from './components/base/Portal'
import StatusBar from './components/base/StatusBar'
import Header from './components/layout/Header'
import { closeHeaderNav } from './components/layout/Header/actions'
import Player from './components/layout/Player'
import { createNavigation } from './navigation'
import { navigationRef } from './navigation/ref'
import { blurSearchInput, setPlaybarPlaylistOpen } from './viewModules/page/store/commit'
import { pageState } from './viewModules/page/store/state'
import { openOnlineSearch } from './viewModules/resource/online/store/action'
import { useIsDark } from './viewModules/theme/reactive'

const Navigation = createNavigation()

const LIGHT_NAVIGATION_THEME: Theme = {
  ...DefaultTheme,
  dark: false,
  colors: { ...DefaultTheme.colors, background: '#ffffff' },
}
const DARK_NAVIGATION_THEME: Theme = {
  ...DarkTheme,
  dark: true,
  colors: { ...DarkTheme.colors, background: '#000000' },
}

const isPointInRect = (rect: { x: number; y: number; width: number; height: number }, pageX: number, pageY: number) =>
  rect.x <= pageX && pageX <= rect.x + rect.width && rect.y <= pageY && pageY <= rect.y + rect.height

const MainContent = () => {
  const isDark = useIsDark()
  const handleStartShouldSetResponderCapture = useCallback((event: GestureResponderEvent) => {
    const { pageX, pageY } = event.nativeEvent
    if (pageState.searchInputActive && !isPointInRect(pageState.searchInputRect, pageX, pageY)) {
      blurSearchInput()
    }
    if (pageState.headerNavExpanded && !isPointInRect(pageState.headerRect, pageX, pageY)) {
      closeHeaderNav()
    }
    if (pageState.playbarPlaylistOpen && !isPointInRect(pageState.playbarRect, pageX, pageY)) {
      setPlaybarPlaylistOpen(false)
    }
    return false
  }, [])
  const navigationTheme = isDark ? DARK_NAVIGATION_THEME : LIGHT_NAVIGATION_THEME

  return (
    <View style={styles.root} onStartShouldSetResponderCapture={handleStartShouldSetResponderCapture}>
      <Header onSearchSubmit={openOnlineSearch} />
      <Navigation ref={navigationRef} theme={navigationTheme} />
      <Player />
      <Portal />
      <Notify />
    </View>
  )
}

export default function Main() {
  return (
    <SafeAreaProvider>
      <StatusBar />
      <MainContent />
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
})
