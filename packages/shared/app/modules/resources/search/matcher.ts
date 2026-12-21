import { SINGERS_RXP } from '@any-listen/common/constants'

import { versionGroups } from './versionChars'
import type { VersionType } from './versionChars'

export interface FindMusicTarget {
  name?: string
  singer?: string
  artist?: string
  albumName?: string
  interval?: string | number | null
}

export interface FindMusicOptions {
  strict?: boolean
}

// 歌曲匹配评分表
// 分数越高越优先；负分表示降权
export const MUSIC_MATCH_SCORE = {
  name: {
    exact: 100,
    includes: 30,
  },
  version: {
    hardMatched: 20,
    softMatched: 10,
    softMismatch: -30,
  },
  singer: {
    exact: 50,
    includes: 20,
    overlap: 10,
  },
  interval: {
    base: 40,
    diffPenalty: 2,
    missing: -10,
  },
  album: {
    exact: 30,
    includes: 10,
  },
} as const

// 忽略大小写、空白和常见标点后的文本，用于歌名/歌手/专辑比较
const STRIP_CHARS_RE = /[\s'’"“”.,，。&、()（）`~\-<>|/\\\][!！?？:：;；]/g

export const normalizeText = (str?: string | null): string => {
  if (typeof str != 'string') return ''
  return str.trim().toLowerCase().replace(STRIP_CHARS_RE, '')
}

export const splitSingers = (singer?: string | null): string[] => {
  if (typeof singer != 'string') return []
  const text = singer.trim()
  if (!text) return []
  return text
    .split(SINGERS_RXP)
    .map((name) => normalizeText(name))
    .filter((name) => name.length > 0)
}

export const parseInterval = (interval?: string | number | null): number => {
  if (interval == null) return 0
  if (typeof interval == 'number') return Number.isFinite(interval) && interval > 0 ? interval : 0
  const text = interval.trim()
  if (!text) return 0
  const parts = text.split(':')
  let total = 0
  let unit = 1
  for (let i = parts.length - 1; i > -1; i--) {
    const value = parseInt(parts[i], 10)
    if (!Number.isFinite(value)) return 0
    total += value * unit
    unit *= 60
  }
  return total
}

const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const IS_ASCII_WORD_RE = /^[a-z0-9 ]+$/i

// 英文词使用词边界匹配，避免 inst 命中 instrumental、mix 命中 remix 等情况
const buildVersionRegExpSource = (words: readonly string[]) => {
  return words
    .map((word) => {
      const body = escapeRegExp(word).replace(/\s+/g, '\\s*')
      return IS_ASCII_WORD_RE.test(word) ? `(?:^|[^a-z])${body}(?![a-z])` : body
    })
    .join('|')
}

const versionGroupsRecord: Record<VersionType, readonly string[]> = versionGroups
const versionTypeList = Object.keys(versionGroupsRecord) as VersionType[]

// 合并为一个正则，一次扫描即可检测所有版本类型
const combinedVersionRegExp = new RegExp(
  versionTypeList.map((type) => `(${buildVersionRegExpSource(versionGroupsRecord[type])})`).join('|'),
  'gi'
)

const getMatchedVersionType = (match: RegExpMatchArray): VersionType | undefined => {
  for (let i = 1; i < match.length; i++) {
    const value = match.at(i)
    if (value != null) return versionTypeList[i - 1]
  }
  return undefined
}

export interface MusicVersionInfo {
  hardVersions: VersionType[]
  hasSoftVersion: boolean
}

// “新版/完整版/重制版”等软版本标记：目标为原版时命中仅降分，不直接排除
export const getMusicVersionInfo = (text?: string | null): MusicVersionInfo => {
  if (typeof text != 'string' || !text) return { hardVersions: [], hasSoftVersion: false }
  let hardVersions: VersionType[] | null = null
  let hasSoftVersion = false
  for (const match of text.matchAll(combinedVersionRegExp)) {
    const type = getMatchedVersionType(match)
    if (!type) continue
    if (type == 'version') {
      hasSoftVersion = true
    } else if (!hardVersions) {
      hardVersions = [type]
    } else if (!hardVersions.includes(type)) {
      hardVersions.push(type)
    }
  }
  return { hardVersions: hardVersions ?? [], hasSoftVersion }
}

export const detectMusicVersions = (text?: string | null): VersionType[] => {
  const info = getMusicVersionInfo(text)
  return info.hasSoftVersion ? [...info.hardVersions, 'version'] : info.hardVersions
}

// 搜索源附加的噪声后缀，如 `爱的供养 (1) _2012 (8,6_18,13,55)`
const NOISE_PAREN_NUMBER_RE = /[（([【]\s*\d{1,4}\s*[）)\]】]/
const NOISE_TIME_SEGMENT_RE = /\d{1,4}(?:[,._\-\s/]+\d{1,4}){2,}/

export const hasTitleNoise = (name?: string | null): boolean => {
  if (typeof name != 'string' || !name) return false
  return NOISE_PAREN_NUMBER_RE.test(name) || NOISE_TIME_SEGMENT_RE.test(name)
}

const isSameStringSet = (a: readonly string[], b: readonly string[]) => {
  if (!a.length || !b.length) return a.length == 0 && b.length == 0
  if (a.length == 1 && b.length == 1) return a[0] == b[0]
  const aSet = new Set(a)
  const bSet = new Set(b)
  if (aSet.size != bSet.size) return false
  for (const value of aSet) {
    if (!bSet.has(value)) return false
  }
  return true
}

const getMaxIntervalDiff = (targetInterval: number, strict: boolean) => {
  const ratio = strict ? 0.05 : 0.1
  const min = strict ? 5 : 30
  return Math.max(min, Math.round(targetInterval * ratio))
}

interface TargetMatchContext {
  targetMusicName: string
  targetHardVersions: VersionType[]
  targetHasSoftVersion: boolean
  targetSingers: string[]
  targetSingerNorm: string
  targetInterval: number
  targetAlbumName: string
  targetHasNoise: boolean
  strict: boolean
}

const createTargetMatchContext = (target: FindMusicTarget, options: FindMusicOptions): TargetMatchContext | null => {
  const targetName = typeof target.name == 'string' ? target.name : ''
  const targetMusicName = normalizeText(targetName)
  if (!targetMusicName) return null
  const targetVersions = getMusicVersionInfo(targetName)
  const targetSinger = target.singer ?? target.artist ?? ''
  return {
    targetMusicName,
    targetHardVersions: targetVersions.hardVersions,
    targetHasSoftVersion: targetVersions.hasSoftVersion,
    targetSingers: splitSingers(targetSinger),
    targetSingerNorm: normalizeText(targetSinger),
    targetInterval: parseInterval(target.interval),
    targetAlbumName: normalizeText(target.albumName),
    targetHasNoise: hasTitleNoise(targetName),
    strict: options.strict ?? true,
  }
}

const scoreCandidateWithContext = (item: AnyListen.Music.MusicInfoOnline, context: TargetMatchContext): number | null => {
  const itemName = typeof item.name == 'string' ? item.name : ''
  const itemMusicName = normalizeText(itemName)
  let score: number

  if (itemMusicName == context.targetMusicName) {
    score = MUSIC_MATCH_SCORE.name.exact
  } else if (
    itemMusicName &&
    (itemMusicName.includes(context.targetMusicName) || context.targetMusicName.includes(itemMusicName))
  ) {
    score = MUSIC_MATCH_SCORE.name.includes
  } else {
    return null
  }

  // 版本标记：混音、现场、伴奏等硬变体仍严格匹配；
  // 新版、完整版、重制版等软版本标记改为降低评分
  const itemVersions = getMusicVersionInfo(itemName)
  if (context.targetHardVersions.length) {
    if (!isSameStringSet(context.targetHardVersions, itemVersions.hardVersions)) return null
    score += MUSIC_MATCH_SCORE.version.hardMatched
  } else if (itemVersions.hardVersions.length) {
    return null
  }

  if (context.targetHasSoftVersion && itemVersions.hasSoftVersion) {
    score += MUSIC_MATCH_SCORE.version.softMatched
  } else if (context.targetHasSoftVersion != itemVersions.hasSoftVersion) {
    score += MUSIC_MATCH_SCORE.version.softMismatch
  }

  // 排除搜索源附加的标题噪声（日期、时间戳、`(1)` 等）
  if (!context.targetHasNoise && hasTitleNoise(itemName)) return null

  if (context.targetSingers.length) {
    const itemSingers = splitSingers(item.singer)
    if (isSameStringSet(context.targetSingers, itemSingers)) {
      score += MUSIC_MATCH_SCORE.singer.exact
    } else {
      const itemSingerNorm = normalizeText(item.singer)
      if (
        context.targetSingerNorm &&
        itemSingerNorm &&
        (itemSingerNorm.includes(context.targetSingerNorm) || context.targetSingerNorm.includes(itemSingerNorm))
      ) {
        score += MUSIC_MATCH_SCORE.singer.includes
      } else if (context.targetSingers.some((singer) => itemSingers.includes(singer))) {
        score += MUSIC_MATCH_SCORE.singer.overlap
      } else {
        return null
      }
    }
  }

  // 时长作为评分项和宽松阈值，不再使用固定 ±5 秒硬过滤
  if (context.targetInterval > 0) {
    const itemInterval = parseInterval(item.interval)
    if (itemInterval > 0) {
      const diff = Math.abs(context.targetInterval - itemInterval)
      if (diff > getMaxIntervalDiff(context.targetInterval, context.strict)) return null
      score += Math.max(0, MUSIC_MATCH_SCORE.interval.base - diff * MUSIC_MATCH_SCORE.interval.diffPenalty)
    } else {
      score += MUSIC_MATCH_SCORE.interval.missing
    }
  }

  if (context.targetAlbumName) {
    const itemAlbumName = normalizeText(item.meta.albumName)
    if (itemAlbumName == context.targetAlbumName) {
      score += MUSIC_MATCH_SCORE.album.exact
    } else if (
      itemAlbumName &&
      (itemAlbumName.includes(context.targetAlbumName) || context.targetAlbumName.includes(itemAlbumName))
    ) {
      score += MUSIC_MATCH_SCORE.album.includes
    }
  }

  return score
}

export const scoreMusicCandidate = (
  item: AnyListen.Music.MusicInfoOnline,
  target: FindMusicTarget,
  options: FindMusicOptions = {}
): number | null => {
  const context = createTargetMatchContext(target, options)
  if (!context) return null
  return scoreCandidateWithContext(item, context)
}

export const findBestMusicMatch = <T extends AnyListen.Music.MusicInfoOnline>(
  list: readonly T[],
  target: FindMusicTarget,
  options: FindMusicOptions = {}
): T | null => {
  const context = createTargetMatchContext(target, options)
  if (!context) return null
  let best: T | null = null
  let bestScore = -Infinity
  for (const item of list) {
    const score = scoreCandidateWithContext(item, context)
    if (score == null) continue
    if (score > bestScore) {
      best = item
      bestScore = score
    }
  }
  return best
}
