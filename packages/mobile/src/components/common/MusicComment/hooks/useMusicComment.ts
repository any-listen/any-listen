import { useCallback, useEffect, useRef, useState } from 'react'

import { musicComment } from '@/viewModules/resource/musicComment/action'
import { findMusic } from '@/viewModules/resource/search/music/actions'

import { COMMENT_PAGE_LIMIT, createCommentListState, type CommentListState, type CommentType } from '../shared'

interface CommonState {
  loading: boolean
  error: boolean
}

const INITIAL_COMMON_STATE: CommonState = { loading: false, error: false }

interface LoadPageParams {
  type: CommentType
  page: number
  limit: number
  onlineMusic: AnyListen.Music.MusicInfoOnline
  source: AnyListen.IPCResource.SourceItem
  append: boolean
}

export const useMusicComment = (
  musicInfo: AnyListen.Music.MusicInfo,
  source: AnyListen.IPCResource.SourceItem | null,
  refreshToken: number
) => {
  const needsFindMusic = source != null && (musicInfo.isLocal || musicInfo.meta.source !== source.id)
  const createInitialListState = (): CommentListState =>
    source ? { ...createCommentListState(), isLoading: true } : createCommentListState()
  const [available, setAvailable] = useState(source != null)
  const [commonState, setCommonState] = useState<CommonState>(() => ({
    loading: needsFindMusic,
    error: false,
  }))
  const [activeTab, setActiveTab] = useState<CommentType>('hot')
  const [hotComment, setHotComment] = useState<CommentListState>(createInitialListState)
  const [newComment, setNewComment] = useState<CommentListState>(createInitialListState)
  const [reloadToken, setReloadToken] = useState(0)

  const runIdRef = useRef(0)
  const loadingRef = useRef<Record<CommentType, boolean>>({ hot: false, new: false })
  const onlineMusicRef = useRef<AnyListen.Music.MusicInfoOnline | null>(null)

  const updateListState = useCallback((type: CommentType, updater: (prev: CommentListState) => CommentListState) => {
    if (type === 'hot') {
      setHotComment(updater)
    } else {
      setNewComment(updater)
    }
  }, [])

  const loadPage = useCallback(
    async ({ type, page, limit, onlineMusic, source: currentSource, append }: LoadPageParams) => {
      if (loadingRef.current[type]) return
      loadingRef.current[type] = true
      const runId = runIdRef.current
      updateListState(type, (prev) => ({ ...prev, isLoading: true, isLoadError: false }))
      try {
        const result = await musicComment({
          extensionId: currentSource.extensionId,
          source: currentSource.id,
          musicInfo: onlineMusic,
          page,
          limit,
          type,
        })
        if (runId !== runIdRef.current) return
        updateListState(type, (prev) => ({
          ...prev,
          isLoading: false,
          isLoadError: false,
          page: result.page,
          total: result.total,
          limit: result.limit,
          list: append ? [...prev.list, ...result.list] : result.list,
        }))
      } catch (error) {
        console.log(error)
        if (runId !== runIdRef.current) return
        updateListState(type, (prev) => ({ ...prev, isLoading: false, isLoadError: true }))
      } finally {
        if (runId === runIdRef.current) loadingRef.current[type] = false
      }
    },
    [updateListState]
  )

  useEffect(() => {
    const runId = ++runIdRef.current
    loadingRef.current = { hot: false, new: false }
    onlineMusicRef.current = null
    const load = async () => {
      setHotComment(createCommentListState())
      setNewComment(createCommentListState())
      setCommonState(INITIAL_COMMON_STATE)
      if (!source) {
        setAvailable(false)
        return
      }
      setAvailable(true)
      const currentSource = source
      let onlineMusic: AnyListen.Music.MusicInfoOnline | null
      if (musicInfo.isLocal || musicInfo.meta.source !== currentSource.id) {
        setCommonState({ loading: true, error: false })
        try {
          onlineMusic = await findMusic({
            extensionId: currentSource.extensionId,
            source: currentSource.id,
            name: musicInfo.name,
            artist: musicInfo.singer,
            albumName: musicInfo.meta.albumName,
            interval: musicInfo.interval,
            strict: false,
          })
        } catch (error) {
          console.log(error)
          if (runId !== runIdRef.current) return
          setCommonState({ loading: false, error: true })
          return
        }
        if (runId !== runIdRef.current) return
        setCommonState(INITIAL_COMMON_STATE)
      } else {
        onlineMusic = musicInfo
      }
      if (!onlineMusic) {
        setAvailable(false)
        setHotComment(createCommentListState())
        setNewComment(createCommentListState())
        return
      }
      onlineMusicRef.current = onlineMusic
      void loadPage({ type: 'hot', page: 1, limit: COMMENT_PAGE_LIMIT, onlineMusic, source: currentSource, append: false })
      void loadPage({ type: 'new', page: 1, limit: COMMENT_PAGE_LIMIT, onlineMusic, source: currentSource, append: false })
    }
    void load()
    return () => {
      if (runId === runIdRef.current) runIdRef.current += 1
    }
  }, [loadPage, musicInfo, refreshToken, reloadToken, source])

  const loadMore = useCallback(
    (type: CommentType) => {
      const onlineMusic = onlineMusicRef.current
      if (!onlineMusic || !source) return
      const state = type === 'hot' ? hotComment : newComment
      if (state.isLoading || state.isLoadError || !state.list.length || state.list.length >= state.total) return
      void loadPage({ type, page: state.page + 1, limit: state.limit, onlineMusic, source, append: true })
    },
    [hotComment, loadPage, newComment, source]
  )

  const retry = useCallback(
    (type: CommentType) => {
      const onlineMusic = onlineMusicRef.current
      if (!onlineMusic || !source) return
      const state = type === 'hot' ? hotComment : newComment
      void loadPage({
        type,
        page: state.page + 1,
        limit: state.limit,
        onlineMusic,
        source,
        append: state.list.length > 0,
      })
    },
    [hotComment, loadPage, newComment, source]
  )

  const reload = useCallback(() => {
    setReloadToken((value) => value + 1)
  }, [])

  return {
    available,
    commonState,
    activeTab,
    setActiveTab,
    hotComment,
    newComment,
    loadMore,
    retry,
    reload,
  }
}
