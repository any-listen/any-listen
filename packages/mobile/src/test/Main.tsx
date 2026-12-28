import { createStaticNavigation } from '@react-navigation/native'
import { Link } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import * as React from 'react'
import { useEffect } from 'react'
import { View, Text } from 'react-native'

import { Dirs } from '@/shared/nativeModules/fileSystem'
import {
  clearBackgroundInterval,
  clearBackgroundTimeout,
  setBackgroundInterval,
  setBackgroundTimeout,
} from '@/shared/nativeModules/utils'

import DBScreen from './db/App'
import NativeModulesScreen from './modules/App'
import PlayerScreen, { init } from './player/App'
import QuickjsScreen from './quickjs/App'

init().catch((error) => console.error('Player initialization failed', error))

function HomeScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Home Screen</Text>
      <Link screen="Details" params={{}}>
        Go to Details
      </Link>
      <Link screen="DB" params={{}}>
        Go to DB
      </Link>
      <Link screen="Player" params={{}}>
        Go to Player
      </Link>
      <Link screen="Quickjs" params={{}}>
        Go to Quickjs
      </Link>
      <Link screen="NativeModules" params={{}}>
        Go to Native Modules
      </Link>
    </View>
  )
}
function DetailsScreen() {
  useEffect(() => {
    console.log('DetailsScreen mounted')
    const timeoutId = setBackgroundTimeout(() => {
      console.log('Background timeout triggered')
    }, 1000)
    const timeoutId2 = setBackgroundTimeout(() => {
      console.log('Background timeout triggered2')
    }, 500)
    const timeoutId3 = setBackgroundInterval(() => {
      console.log('Background interval triggered3')
    }, 1000)

    return () => {
      clearBackgroundTimeout(timeoutId)
      clearBackgroundTimeout(timeoutId2)
      clearBackgroundInterval(timeoutId3)
    }
  }, [])
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Details Screen</Text>
      <Text>
        temporaryDirectoryPath: {'\n'}
        {Dirs.CacheDir}
      </Text>
    </View>
  )
}

const RootStack = createNativeStackNavigator({
  initialRouteName: 'Home',
  screenOptions: {
    headerStyle: { backgroundColor: 'tomato' },
  },
  screens: {
    Home: HomeScreen,
    Details: DetailsScreen,
    DB: DBScreen,
    Player: PlayerScreen,
    Quickjs: QuickjsScreen,
    NativeModules: NativeModulesScreen,
  },
})

const Navigation = createStaticNavigation(RootStack)

export default function App() {
  return <Navigation />
}
