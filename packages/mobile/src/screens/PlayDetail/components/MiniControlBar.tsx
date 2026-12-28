import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import ChatIcon from '@/assets/svgs/chat.svg'
import PauseIcon from '@/assets/svgs/pause.svg'
import PlayIcon from '@/assets/svgs/play.svg'
import SkipNextIcon from '@/assets/svgs/skip-next.svg'
import SkipPrevIcon from '@/assets/svgs/skip-prev.svg'
import { useI18n } from '@/i18n'
import { showMusicComment, skipNext, skipPrev, togglePlay } from '@/viewModules/player/actions'

import { usePlayingPulse } from '../hooks/usePlayingPulse'
import PlaybackButton from './PlaybackButton'

const handlePrev = () => {
  void skipPrev()
}
const handleNext = () => {
  void skipNext()
}
const handleTogglePlay = () => {
  togglePlay()
}
const handleShowComment = () => {
  void showMusicComment()
}

const MiniControlBar = memo(() => {
  const styles = useStyle()
  const t = useI18n()
  const { playing, scale } = usePlayingPulse()

  return (
    <View style={styles.container}>
      <View style={styles.side} />
      <View style={styles.controls}>
        <PlaybackButton style={styles.btn} icon={SkipPrevIcon} size={26} label={t('player__prev')} onPress={handlePrev} />
        <PlaybackButton
          style={styles.playBtn}
          icon={playing ? PauseIcon : PlayIcon}
          iconScale={scale}
          size={32}
          label={t(playing ? 'player__pause' : 'player__play')}
          onPress={handleTogglePlay}
        />
        <PlaybackButton style={styles.btn} icon={SkipNextIcon} size={26} label={t('player__next')} onPress={handleNext} />
      </View>
      <View style={[styles.side, styles.sideRight]}>
        <PlaybackButton
          style={styles.commentBtn}
          icon={ChatIcon}
          size={24}
          label={t('music_comment.show')}
          colorKey="--color-font"
          opacity={0.5}
          onPress={handleShowComment}
        />
      </View>
    </View>
  )
})

MiniControlBar.displayName = 'PlayDetailMiniControlBar'

export default MiniControlBar

const useStyle = createStyleHook({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  side: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sideRight: {
    justifyContent: 'flex-end',
    paddingRight: 12,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  btn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
