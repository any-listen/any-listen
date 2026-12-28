import { useCallback, useSyncExternalStore } from 'react'

import { hasDislike } from './store/actions'
import { dislikeListEvent } from './store/event'
import { dislikeListState } from './store/state'

const subscribeDislikeUpdated = (callback: () => void) => dislikeListEvent.on('updated', callback)
const getDislikeListRuleCountSnapshot = () => dislikeListState.count
export const useDislikeListRuleCount = () => useSyncExternalStore(subscribeDislikeUpdated, getDislikeListRuleCountSnapshot)

export const useHasDislike = (info: AnyListen.Music.MusicInfo | null) => {
  const getSnapshot = useCallback(() => (info ? hasDislike(info) : false), [info])
  return useSyncExternalStore(subscribeDislikeUpdated, getSnapshot)
}
