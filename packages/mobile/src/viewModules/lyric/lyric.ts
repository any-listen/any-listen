import Lyric from 'lrc-file-parser'
// import { setStatusText } from '@/modules/player/store/actions'

import { settingState } from '../setting/store/state'
import { setLines, setOffset as setStoreOffset, setText } from './store/action'

let lrc: Lyric | null

export const setOffset = (offset: number) => {
  lrc?.setOffset(offset)
}

export const setPlaybackRate = (rate: number) => {
  lrc?.setPlaybackRate(rate)
}

export const setLyric = (lrcStr: string, extLrc: string[]) => {
  lrc?.setLyric(lrcStr, extLrc)
}

export const play = (currentTime: number) => {
  lrc?.play(currentTime)
}
export const pause = () => {
  lrc?.pause()
}

export const stop = () => {
  lrc?.setLyric('')
  setText('', -1)
}

export const initLyric = () => {
  lrc = new Lyric({
    onPlay(line: number, text: string) {
      setText(text, line)
      // setStatusText(text)
      // console.log('onPlay', line, text)
    },
    onSetLyric(lines, offset, globalOffset) {
      // listening lyrics seting event
      // console.log(lines) // lines is array of all lyric text
      setLines([...lines])
      setText('', -1)
      setStoreOffset(offset)
    },
    playbackRate: settingState.setting['player.playbackRate'],
    // offset: 80,
  })
  return () => {
    lrc?.pause()
    lrc = null
  }
}
