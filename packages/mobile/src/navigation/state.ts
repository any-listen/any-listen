import type { screens } from '../navigation/screens'
import type { PLAY_HISTORY_SCREEN } from './screenNames'

export interface NavigationState {
  currentRoute: keyof typeof screens | typeof PLAY_HISTORY_SCREEN | null
}
const navigationState: NavigationState = {
  currentRoute: null,
}

export { navigationState }
