export const versionGroups = {
  // 伴奏 / 无人声
  instrumental: [
    'instrumental',
    'inst',
    'karaoke',
    'backing track',
    'minus one',
    'minus vocal',
    'no vocal',
    'off vocal',
    'vocal removed',
    '伴奏',
    '伴唱',
    '卡拉ok',
    '纯音乐',
    '无人声',
    '去人声',
    '消音',
    '清唱',
    'オフボーカル',
    'インスト',
    '반주',
    '노래방',
  ],

  // 现场
  live: [
    'live',
    'concert',
    'tour',
    'festival',
    'stage',
    'session',
    '现场',
    '演唱会',
    '巡演',
    '音乐会',
    'ライブ',
    '공연',
    '라이브',
  ],

  // 翻唱
  cover: ['cover', 'tribute', 'rendition', 'remake', '翻唱', '致敬', '改编', 'カバー', '커버'],

  // 混音
  remix: [
    'remix',
    'mix',
    'club',
    'dance',
    'extended',
    'house',
    'edm',
    'dj',
    'dub',
    'trap',
    '混音',
    '重混',
    '电音',
    '舞曲',
    '串烧',
    '嗨曲',
    '加快',
    'リミックス',
    '리믹스',
  ],

  // 原声 / 不插电
  acoustic: ['acoustic', 'unplugged', 'stripped', '原声', '不插电', 'アコースティック', '어쿠스틱'],

  // Demo
  demo: ['demo', '小样', '试听', '抢听', 'デモ', '데모'],

  // 速度变化
  speed: ['slowed', 'slowed reverb', 'sped up', 'speed up', 'nightcore', '慢速', '加速', '变速', '慢四', '慢摇', 'ナイトコア'],

  // 特殊乐器版
  special: [
    'piano',
    'guitar',
    'orchestra',
    'symphony',
    'violin',
    '钢琴',
    '吉他',
    '管弦乐',
    '小提琴',
    'ピアノ',
    'ギター',
    '피아노',
    '기타',
  ],

  // 其他版本 / 重制
  version: ['新版', '完整版', '正式版', '重制版', '特别版', '典藏版', '豪华版', '纯享版', 'deluxe', 'remaster', 'remastered'],
} as const

export type VersionType = keyof typeof versionGroups

export const versionChars: string[] = Object.values(versionGroups).flatMap((group) => Array.from(group))
