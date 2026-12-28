import { useCallback, useState } from 'react'

const resolveCommentSource = (
  musicInfo: AnyListen.Music.MusicInfo,
  sources: AnyListen.IPCResource.SourceItem[],
  current: AnyListen.IPCResource.SourceItem | null
): AnyListen.IPCResource.SourceItem | null => {
  if (!sources.length) return null
  if (!musicInfo.isLocal) {
    const target = sources.find((item) => item.id === musicInfo.meta.source)
    if (target && current?.id !== target.id) return target
  }
  if (!current) return sources[0]
  if (!sources.some((item) => item.sId === current.sId)) {
    return sources.find((item) => item.id === current.id) ?? sources[0]
  }
  return current
}

interface CommentSourceState {
  musicInfo: AnyListen.Music.MusicInfo
  sources: AnyListen.IPCResource.SourceItem[]
  source: AnyListen.IPCResource.SourceItem | null
}

export const useCommentSource = (musicInfo: AnyListen.Music.MusicInfo, sources: AnyListen.IPCResource.SourceItem[]) => {
  const [state, setState] = useState<CommentSourceState>(() => ({
    musicInfo,
    sources,
    source: resolveCommentSource(musicInfo, sources, null),
  }))

  if (state.musicInfo !== musicInfo || state.sources !== sources) {
    setState({
      musicInfo,
      sources,
      source: resolveCommentSource(musicInfo, sources, state.source),
    })
  }

  const source =
    state.musicInfo === musicInfo && state.sources === sources
      ? state.source
      : resolveCommentSource(musicInfo, sources, state.source)

  const setSource = useCallback((nextSource: AnyListen.IPCResource.SourceItem) => {
    setState((prev) => ({ ...prev, source: nextSource }))
  }, [])

  return [source, setSource] as const
}
