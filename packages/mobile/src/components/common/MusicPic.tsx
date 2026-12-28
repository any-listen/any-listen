import { memo, useCallback, useEffect, useRef, useState } from 'react'

import Image from '@/components/base/Image'
import { getMusicPicDelay } from '@/viewModules/player/store/actions'

interface MusicPicProps {
  musicInfo: AnyListen.Music.MusicInfo
  listId: string
  source: AnyListen.Player.SourceType
}

const MusicPic = memo(({ musicInfo, listId, source }: MusicPicProps) => {
  const musicInfoRef = useRef(musicInfo)
  const cancelLoadRef = useRef<(() => void) | null>(null)
  const retryedRef = useRef(false)
  const metaPicUrl = musicInfo.meta.picUrl ?? null
  const [loadedPic, setLoadedPic] = useState<{ id: string; metaPicUrl: string | null; url: string | null } | null>(null)

  const picUrl = loadedPic?.id === musicInfo.id && loadedPic.metaPicUrl === metaPicUrl ? loadedPic.url : metaPicUrl

  useEffect(() => {
    musicInfoRef.current = musicInfo
    retryedRef.current = false
  }, [musicInfo])

  const loadPic = useCallback(
    (isRefresh = false) => {
      cancelLoadRef.current?.()
      const target = musicInfoRef.current
      cancelLoadRef.current =
        getMusicPicDelay({ musicInfo: target, listId, source, isRefresh }, (url) => {
          cancelLoadRef.current = null
          const latest = musicInfoRef.current
          setLoadedPic({ id: latest.id, metaPicUrl: latest.meta.picUrl ?? null, url })
        }) ?? null
    },
    [listId, source]
  )

  useEffect(() => {
    retryedRef.current = false
    loadPic()
    return () => {
      cancelLoadRef.current?.()
      cancelLoadRef.current = null
    }
  }, [loadPic])

  const handleError = useCallback(() => {
    const target = musicInfoRef.current
    setLoadedPic({ id: target.id, metaPicUrl: target.meta.picUrl ?? null, url: null })
    if (retryedRef.current) return
    retryedRef.current = true
    loadPic(true)
  }, [loadPic])

  return <Image src={picUrl} onError={handleError} />
})

MusicPic.displayName = 'MusicPic'

export default MusicPic
