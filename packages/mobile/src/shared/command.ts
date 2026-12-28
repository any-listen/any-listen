const VIEW_MAIN_COMMON_COMMANDS = [
  'play',
  'pause',
  'playToggle',
  'next',
  'previous',
  'favorite',
  'unfavorite',
  'dislike',
  'muteToggle',
  'volumeUp',
  'volumeDown',
  'seekForward',
  'seekBackward',
  'showMusicComment',
  'focusSearchInput',
  'run',
] as const

const MAIN_MOBILE_COMMANDS = [
  'exit',
  'desktopLyric.showToggle',
  'desktopLyric.alwaysOnTopToggle',
  'desktopLyric.lockToggle',
] as const

export const VIEW_MAIN_HIDDEN_COMMANDS = [] as const

export const MAIN_HIDDEN_COMMANDS = ['hide', 'show'] as const

export const VIEW_MAIN_COMMANDS = VIEW_MAIN_COMMON_COMMANDS
export const MAIN_COMMANDS = MAIN_MOBILE_COMMANDS

export const VIEW_MAIN_ALL_COMMANDS = [...VIEW_MAIN_COMMANDS, ...VIEW_MAIN_HIDDEN_COMMANDS]

export const MAIN_ALL_COMMANDS = [...MAIN_COMMANDS, ...MAIN_HIDDEN_COMMANDS]
