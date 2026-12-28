import { isUrl } from '@any-listen/common/common'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, type ImageURISource } from 'react-native'

import { proxyServerState } from '@/modules/proxyServer'
import { defaultHeaders } from '@/shared/request'
import { buildUrl } from '@/shared/tools'
import { useMusicId, useMusicPic, usePicLoadStatus } from '@/viewModules/player/reactive'

const FILE_RXP = /^file:\/\//i
const CROSSFADE_DURATION = 260
/** 没有封面地址时的兜底等待时间，避免无限保留上一首封面 */
const NULL_FALLBACK_TIMEOUT = 5000

type IncomingCover = { url: string | null } | null

const buildImageSource = (src: string | null): ImageURISource | null => {
  if (!src) return null
  const derivedSrc = buildUrl(src, proxyServerState.host)
  return {
    uri: isUrl(derivedSrc) ? derivedSrc : FILE_RXP.test(derivedSrc) ? derivedSrc : `file://${derivedSrc}`,
    headers: defaultHeaders,
    cache: 'force-cache',
  }
}

/**
 * 播放详情页封面切换逻辑：
 * - 切歌时保留旧封面，待新封面图片加载完成后再淡入切换
 * - 新封面获取失败/加载失败时淡入回退到默认占位图
 */
export const useCoverCrossfade = () => {
  const musicId = useMusicId()
  const musicPic = useMusicPic()
  const picLoadStatus = usePicLoadStatus()
  const initialDisplayedUrl = musicId && musicPic ? musicPic : null

  const [displayedUrl, setDisplayedUrl] = useState<string | null>(() => initialDisplayedUrl)
  const [incoming, setIncoming] = useState<IncomingCover>(null)
  const displayedUrlRef = useRef<string | null>(initialDisplayedUrl)
  const incomingRef = useRef<IncomingCover>(null)
  const failedUrlRef = useRef<string | null>(null)
  const prevMusicIdRef = useRef<string | null | undefined>(undefined)
  const [overlayOpacity] = useState(() => new Animated.Value(0))
  const animationRef = useRef<Animated.CompositeAnimation | null>(null)
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const updateDisplayedUrl = useCallback((url: string | null) => {
    displayedUrlRef.current = url
    setDisplayedUrl(url)
  }, [])

  const updateIncoming = useCallback((next: IncomingCover) => {
    incomingRef.current = next
    setIncoming(next)
  }, [])

  const stopOverlayAnimation = useCallback(() => {
    animationRef.current?.stop()
    animationRef.current = null
    overlayOpacity.setValue(0)
  }, [overlayOpacity])

  const clearFallbackTimer = useCallback(() => {
    if (!fallbackTimerRef.current) return
    clearTimeout(fallbackTimerRef.current)
    fallbackTimerRef.current = null
  }, [])

  const startCrossfade = useCallback(
    (url: string | null) => {
      animationRef.current?.stop()
      overlayOpacity.setValue(0)
      const animation = Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: CROSSFADE_DURATION,
        easing: Easing.out((value) => Easing.quad(value)),
        useNativeDriver: true,
      })
      animationRef.current = animation
      animation.start(({ finished }) => {
        if (animationRef.current === animation) animationRef.current = null
        if (!finished) return
        if (incomingRef.current?.url !== url) return
        updateDisplayedUrl(url)
        updateIncoming(null)
        overlayOpacity.setValue(0)
      })
    },
    [overlayOpacity, updateDisplayedUrl, updateIncoming]
  )

  const fallbackToPlaceholder = useCallback(() => {
    if (displayedUrlRef.current === null) {
      if (incomingRef.current) {
        stopOverlayAnimation()
        updateIncoming(null)
      }
      return
    }
    if (incomingRef.current?.url === null) return
    stopOverlayAnimation()
    updateIncoming({ url: null })
  }, [stopOverlayAnimation, updateIncoming])

  // 占位图没有加载事件，切换到占位图时直接开始淡入
  useEffect(() => {
    if (incoming?.url === null) {
      startCrossfade(null)
    }
  }, [incoming, startCrossfade])

  useEffect(() => {
    return () => {
      animationRef.current?.stop()
      animationRef.current = null
      clearFallbackTimer()
    }
  }, [clearFallbackTimer])

  useEffect(() => {
    clearFallbackTimer()
    if (prevMusicIdRef.current !== musicId) {
      prevMusicIdRef.current = musicId
      failedUrlRef.current = null
    }
    if (!musicId) {
      fallbackToPlaceholder()
      return
    }

    const targetUrl = musicPic || null
    if (failedUrlRef.current !== targetUrl) failedUrlRef.current = null

    if (targetUrl) {
      if (targetUrl === displayedUrlRef.current) {
        if (incomingRef.current) {
          stopOverlayAnimation()
          updateIncoming(null)
        }
        return
      }
      if (failedUrlRef.current === targetUrl) {
        fallbackToPlaceholder()
        return
      }
      if (incomingRef.current?.url !== targetUrl) {
        stopOverlayAnimation()
        updateIncoming({ url: targetUrl })
      }
      return
    }

    if (picLoadStatus === 'loading') {
      fallbackTimerRef.current = setTimeout(() => {
        fallbackTimerRef.current = null
        fallbackToPlaceholder()
      }, NULL_FALLBACK_TIMEOUT)
      return
    }
    fallbackToPlaceholder()
  }, [clearFallbackTimer, fallbackToPlaceholder, musicId, musicPic, picLoadStatus, stopOverlayAnimation, updateIncoming])

  const handleIncomingLoad = useCallback(
    (url: string | null) => {
      if (url == null || incomingRef.current?.url !== url) return
      startCrossfade(url)
    },
    [startCrossfade]
  )

  const handleIncomingError = useCallback(
    (url: string | null) => {
      if (url == null || incomingRef.current?.url !== url) return
      failedUrlRef.current = url
      if (displayedUrlRef.current === null) {
        stopOverlayAnimation()
        updateIncoming(null)
        return
      }
      stopOverlayAnimation()
      updateIncoming({ url: null })
    },
    [stopOverlayAnimation, updateIncoming]
  )

  const handleDisplayedError = useCallback(
    (url: string | null) => {
      if (url == null || displayedUrlRef.current !== url) return
      failedUrlRef.current = url
      updateDisplayedUrl(null)
    },
    [updateDisplayedUrl]
  )

  const incomingUrl = incoming?.url ?? null
  const displayedSource = useMemo(() => buildImageSource(displayedUrl), [displayedUrl])
  const incomingSource = useMemo(() => buildImageSource(incomingUrl), [incomingUrl])

  return {
    displayedUrl,
    displayedSource,
    incomingSource,
    incoming,
    incomingUrl,
    overlayOpacity,
    handleIncomingLoad,
    handleIncomingError,
    handleDisplayedError,
  }
}
