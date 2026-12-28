import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import PauseIcon from '@/assets/svgs/pause.svg'
import PlayIcon from '@/assets/svgs/play.svg'
import SkipNextIcon from '@/assets/svgs/skip-next.svg'
import SkipPrevIcon from '@/assets/svgs/skip-prev.svg'
import { useI18n } from '@/i18n'
import { skipNext, skipPrev, togglePlay } from '@/viewModules/player/actions'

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

const PlayControls = memo(() => {
  const styles = useStyle()
  const t = useI18n()
  const { playing, scale } = usePlayingPulse()

  return (
    <View style={styles.container}>
      <PlaybackButton style={styles.btn} icon={SkipPrevIcon} size={36} label={t('player__prev')} onPress={handlePrev} />
      <PlaybackButton
        style={styles.playBtn}
        icon={playing ? PauseIcon : PlayIcon}
        iconScale={scale}
        size={44}
        label={t(playing ? 'player__pause' : 'player__play')}
        onPress={handleTogglePlay}
      />
      <PlaybackButton style={styles.btn} icon={SkipNextIcon} size={36} label={t('player__next')} onPress={handleNext} />
    </View>
  )
})

PlayControls.displayName = 'PlayControls'

export default PlayControls

const useStyle = createStyleHook({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingVertical: 6,
  },
  btn: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
