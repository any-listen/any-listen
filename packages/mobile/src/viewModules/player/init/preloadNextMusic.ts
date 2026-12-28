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

const checkMusicUrl = async (url: string): Promise<boolean> => {
  return preload(buildUrl(url, proxyServerState.host))
    .then(() => true)
    .catch((err) => {
      console.error('Failed to preload music URL:', err)
      return false
    })
}

const preloadMusicInfo = {
  isLoading: false,
  preProgress: 0,
  info: null as AnyListen.Player.PlayMusicInfo | null,
}
const resetPreloadInfo = () => {
  preloadMusicInfo.preProgress = 0
  preloadMusicInfo.info = null
  preloadMusicInfo.isLoading = false
}
const preloadNextMusicUrl = async (curTime: number) => {
  if (preloadMusicInfo.isLoading || curTime - preloadMusicInfo.preProgress < 3) return
  preloadMusicInfo.isLoading = true
  console.log('preload next music url')
  const info = await getNextPlayMusicInfo()
  if (info) {
    preloadMusicInfo.info = info
    const { url } = await getMusicUrl({ musicInfo: info.musicInfo }).catch(() => ({ url: '' }))
    if (url) {
      console.log('preload url', url)
      const result = await checkMusicUrl(url)
      if (!result) {
        const { url } = await getMusicUrl({ musicInfo: info.musicInfo, isRefresh: true }).catch(() => ({ url: '' }))
        // 空地址不进检查：audio.src 置空不会触发任何事件，checkMusicUrl 会永远挂起并泄漏监听器
        if (url) void checkMusicUrl(url)
        console.log('preload url refresh', url)
      }
    }
  }
  preloadMusicInfo.isLoading = false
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
