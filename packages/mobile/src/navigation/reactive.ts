import { useSyncExternalStore } from 'react'

import { navigationEvent } from './event'
import { navigationState } from './state'

const subscribe = (onStoreChange: () => void) => navigationEvent.on('routeFocus', onStoreChange)
const getSnapshot = () => navigationState.currentRoute

export const useCurrentRoute = () => {
  return useSyncExternalStore(subscribe, getSnapshot)
}
