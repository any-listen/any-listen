import { createStaticNavigation } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { setCurrentRoute } from './commit'
import { navigationRef } from './ref'
import { LIBRARY_SCREEN } from './screenNames'
import { screens } from './screens'
import type { NavigationState } from './state'

export const createNavigation = () => {
  const RootStack = createNativeStackNavigator({
    screenListeners: {
      focus: () => {
        const name = navigationRef.getCurrentRoute()?.name
        if (name == null) return
        setCurrentRoute(name as NavigationState['currentRoute'])
      },
      state: (evt) => {
        const target = evt.data.state.routes[evt.data.state.index]?.name
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        if (target == null) return
        setCurrentRoute(target as NavigationState['currentRoute'])
      },
    },
    initialRouteName: LIBRARY_SCREEN,
    screenOptions: {
      headerShown: false,
    },
    screens,
  })

  return createStaticNavigation(RootStack)
}
