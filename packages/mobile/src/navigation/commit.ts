import { navigationEvent } from './event'
import { type NavigationState, navigationState } from './state'

export const setCurrentRoute = (route: NavigationState['currentRoute']) => {
  if (navigationState.currentRoute === route) return
  navigationState.currentRoute = route
  navigationEvent.routeFocus(route)
}
