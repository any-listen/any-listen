import type { Line } from 'lrc-file-parser'

export type { Line }

export interface InitState {
  lines: Line[]
  text: string
  line: number
  offset: number // 歌词延迟
}

export const lyricState: InitState = {
  lines: [],
  text: '',
  line: 0,
  offset: 0, // 歌词延迟
}
