import { generateIdSimple } from '@any-listen/common/common'

import { appState } from '@/app'
import { proxyServerState } from '@/modules/proxyServer'
import { buildUrl } from '@/shared/tools'
import { settingEvent } from '@/viewModules/setting/store/event'

import { preload } from '../player'
import { onPlayerCreated } from '../shared'
import { playerEvent } from '../store/event'
import { getNextPlayMusicInfo, resetRandomNextMusicInfo } from '../store/playerActions'
import { getMusicUrl } from '../store/playerRemoteAction'
import { playerState } from '../store/state'

const PRELOAD_TIME = 15

type PreloadResult = 'ok' | 'failed' | 'cancelled'

const isPreloadCancelled = (err: unknown): boolean =>
  typeof err === 'object' && err !== null && (err as { code?: unknown }).code === 'PRELOAD_CANCELLED'

const checkMusicUrl = async (url: string): Promise<PreloadResult> => {
  return preload(buildUrl(url, proxyServerState.host))
    .then((): PreloadResult => 'ok')
    .catch((err: unknown) => {
      if (isPreloadCancelled(err)) return 'cancelled'
      console.error('Failed to preload music URL:', err)
      return 'failed'
    })
}

const preloadMusicInfo = {
  isLoading: false,
  preProgress: 0,
  info: null as AnyListen.Player.PlayMusicInfo | null,
  preloadRequestId: '',
}
const resetPreloadInfo = () => {
  preloadMusicInfo.preloadRequestId = generateIdSimple()
  preloadMusicInfo.preProgress = 0
  preloadMusicInfo.info = null
  preloadMusicInfo.isLoading = false
}
const preloadNextMusicUrl = async (curTime: number) => {
  if (preloadMusicInfo.isLoading || curTime - preloadMusicInfo.preProgress < 3) return
  // 未启用缓存时原生层无法预加载,直接跳过,避免触发无意义的重试请求
  if (appState.appSetting['player.cacheSize'] <= 0) return
  preloadMusicInfo.isLoading = true
  const requestId = generateIdSimple()
  preloadMusicInfo.preloadRequestId = requestId
  console.log('preload next music url')
  try {
    const info = await getNextPlayMusicInfo()
    if (requestId !== preloadMusicInfo.preloadRequestId) return
    if (info) {
      preloadMusicInfo.info = info
      const { url } = await getMusicUrl({ musicInfo: info.musicInfo }).catch(() => ({ url: '' }))
      if (requestId !== preloadMusicInfo.preloadRequestId) return
      if (url) {
        console.log('preload url', url)
        const result = await checkMusicUrl(url)
        if (requestId !== preloadMusicInfo.preloadRequestId) return
        // 被新的预加载请求取消时不重试,否则重新发起预加载又会取消新请求,形成循环
        if (result === 'failed') {
          const { url: refreshedUrl } = await getMusicUrl({ musicInfo: info.musicInfo, isRefresh: true }).catch(() => ({
            url: '',
          }))
          if (requestId !== preloadMusicInfo.preloadRequestId) return
          // 空地址不进检查：audio.src 置空不会触发任何事件，checkMusicUrl 会永远挂起并泄漏监听器
          if (refreshedUrl) void checkMusicUrl(refreshedUrl)
          console.log('preload url refresh', refreshedUrl)
        }
      }
    }
  } finally {
    if (requestId === preloadMusicInfo.preloadRequestId) preloadMusicInfo.isLoading = false
  }
}

export const initPreloadNextMusic = () => {
  onPlayerCreated(() => {
    playerEvent.on('setProgress', (time: number, maxTime?: number) => {
      if (!playerState.musicInfo.id) return
      preloadMusicInfo.preProgress = time
    })
    playerEvent.on('musicChanged', resetPreloadInfo)
    settingEvent.on('updated', (keys) => {
      if (keys.includes('player.togglePlayMethod')) {
        if (!preloadMusicInfo.info || preloadMusicInfo.info.playLater) return
        resetRandomNextMusicInfo()
        preloadMusicInfo.info = null
        preloadMusicInfo.preProgress = playerState.progress.nowPlayTime
      }
    })

    playerEvent.on('progressChanged', (progress) => {
      const time = progress.nowPlayTime
      const duration = progress.maxPlayTime
      if (duration > PRELOAD_TIME && duration - time < PRELOAD_TIME && !preloadMusicInfo.info) {
        void preloadNextMusicUrl(time)
      }
    })
  })
}
