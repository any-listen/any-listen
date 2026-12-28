import { buildMusicName } from '@any-listen/common/tools'
import { memo, useMemo } from 'react'
import { TouchableOpacity, View, type StyleProp, type TextStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'
import { useLyricLine, useLyricLines } from '@/viewModules/lyric/reactive'
import {
  useDuration,
  useMusicInfo,
  useNowPlayTimeStr,
  usePlayerPlaying,
  useRemainingTimeStr,
  useStatusText,
} from '@/viewModules/player/reactive'
import { useSettingValue } from '@/viewModules/setting/reactive'

import { locatePlayingMusic, openPlayDetail } from '../actions'
import Progress from './Progress'

interface TextStyleProps {
  style: StyleProp<TextStyle>
}

const MusicName = memo(({ style }: TextStyleProps) => {
  const musicInfo = useMusicInfo()
  const fileNameFormat = useSettingValue('download.fileName')

  const musicLabel = useMemo(() => {
    if (!musicInfo.id) return ''
    return buildMusicName(fileNameFormat, musicInfo.name, musicInfo.singer)
  }, [musicInfo.id, musicInfo.name, musicInfo.singer, fileNameFormat])

  return (
    <Text style={style} size={14} colorKey="--color-font-label" numberOfLines={1}>
      {musicLabel}
    </Text>
  )
})

MusicName.displayName = 'MusicName'

const PlayStatus = memo(({ style }: TextStyleProps) => {
  const playerPlaying = usePlayerPlaying()
  const statusText = useStatusText()
  const lyricLines = useLyricLines()
  const lyricLine = useLyricLine()

  const status = playerPlaying && lyricLines.length ? lyricLine.text : statusText

  return (
    <Text style={style} size={13} numberOfLines={1}>
      {status}
    </Text>
  )
})

PlayStatus.displayName = 'PlayStatus'

const FullPlayTimes = memo(({ style }: TextStyleProps) => {
  const nowPlayTimeStr = useNowPlayTimeStr()
  const duration = useDuration()

  return (
    <Text style={style} size={13} colorKey="--color-350" numberOfLines={1}>
      {nowPlayTimeStr} / {duration.label}
    </Text>
  )
})

FullPlayTimes.displayName = 'FullPlayTimes'

const CountdownPlayTimes = memo(({ style }: TextStyleProps) => {
  const remainingTimeStr = useRemainingTimeStr()

  return (
    <Text style={style} size={13} colorKey="--color-350" numberOfLines={1}>
      {remainingTimeStr}
    </Text>
  )
})

CountdownPlayTimes.displayName = 'CountdownPlayTimes'

const PlayTimes = memo(({ style }: TextStyleProps) => {
  const timeStyle = useSettingValue('common.playBarTimeStyle')

  if (timeStyle === 'hidden') return null
  if (timeStyle === 'countdown') return <CountdownPlayTimes style={style} />
  return <FullPlayTimes style={style} />
})

PlayTimes.displayName = 'PlayTimes'

const PlayInfo = memo(() => {
  const styles = useStyle()
  return (
    <TouchableOpacity style={styles.container} activeOpacity={0.6} onPress={openPlayDetail} onLongPress={locatePlayingMusic}>
      <MusicName style={styles.name} />
      <View style={styles.statusRow}>
        <PlayStatus style={styles.statusText} />
        <PlayTimes style={styles.times} />
        <Progress />
      </View>
    </TouchableOpacity>
  )
})

PlayInfo.displayName = 'PlayInfo'

export default PlayInfo

const useStyle = createStyleHook({
  container: {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    flexDirection: 'column',
    justifyContent: 'center',
    marginLeft: 6,
  },
  name: {
    paddingVertical: 2,
  },
  statusRow: {
    height: '50%',
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 4,
  },
  statusText: {
    flex: 1,
  },
  times: {
    flexShrink: 0,
  },
})
