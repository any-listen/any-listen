import { executeCommand, executeLocalCommand } from '@/viewModules/command/actions'

import { addEventListener, setMediaInfo, stopService, type PlayerActionEvent } from '../player'
import { pause, play, seekTo, skipNext, skipPrev, stop } from '../store/actions'
import { playerEvent } from '../store/event'
import { playerState } from '../store/state'

const clearPlayerSession = async () => {
  try {
    await setMediaInfo(null)
    await stopService()
  } catch (err) {
    console.warn('Failed to clear player session:', err)
  }
}

const handlePlayAction = () => {
  if (playerState.playMusicInfo == null) {
    // 没有可恢复的歌曲(例如冷启动由媒体键拉起服务),释放原生播放服务,避免留下空会话与占位通知
    void clearPlayerSession()
    return
  }
  play()
}

const handlePlayerAction = (action: PlayerActionEvent) => {
  switch (action.action) {
    case 'next':
      void skipNext()
      break
    case 'previous':
      void skipPrev()
      break
    case 'play':
      handlePlayAction()
      break
    case 'pause':
      pause()
      break
    case 'stop':
      stop()
      break
    case 'seek': {
      let time = Math.min(action.position / 1000, playerState.progress.maxPlayTime)
      time = Math.max(time, 0)
      seekTo(time)
      break
    }
    case 'seekBack': {
      const seekOffset = action.increment ?? 5000
      void executeLocalCommand('seekBackward', seekOffset / 1000)
      break
    }
    case 'seekForward': {
      const seekOffset = action.increment ?? 5000
      void executeLocalCommand('seekForward', seekOffset / 1000)
      break
    }
    case 'exit': {
      void executeCommand('exit')
    }
  }
}

export const initPlayerAction = () => {
  playerEvent.on('inited', () => {
    addEventListener('playerAction', handlePlayerAction)
  })
}
