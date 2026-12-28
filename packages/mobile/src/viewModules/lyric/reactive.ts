import { useCallback, useSyncExternalStore } from 'react'

import { lyricEvent } from './store/event'
import { lyricState } from './store/state'

const emptyLyricLine = { line: 0, text: '' }
const getLyricLine = () => lyricState.lines[lyricState.line] ?? emptyLyricLine

const subscribeLinesChanged = (callback: () => void) => lyricEvent.on('linesChanged', callback)
const getLyricLinesSnapshot = () => lyricState.lines
export const useLyricLines = () => useSyncExternalStore(subscribeLinesChanged, getLyricLinesSnapshot)

const subscribeLineChanged = (callback: () => void) => lyricEvent.on('lineChanged', callback)
export const useLyricLine = () => useSyncExternalStore(subscribeLineChanged, getLyricLine)

const getLyricLineIndexSnapshot = () => lyricState.line
export const useLyricLineIndex = () => useSyncExternalStore(subscribeLineChanged, getLyricLineIndexSnapshot)

export const useIsLyricLineActive = (line: number) => {
  const getSnapshot = useCallback(() => lyricState.line === line, [line])
  return useSyncExternalStore(subscribeLineChanged, getSnapshot)
}
