import { memo, type ComponentProps } from 'react'
import { TouchableOpacity, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Pause from '@/assets/svgs/pause.svg'
import Play from '@/assets/svgs/play.svg'
import SkipNext from '@/assets/svgs/skip-next.svg'
import SkipPrev from '@/assets/svgs/skip-prev.svg'
import Icon, { type SvgComponent } from '@/components/base/Icon'
import { useI18n } from '@/i18n'
import { skipNext, skipPrev, togglePlay } from '@/viewModules/player/actions'
import { usePlaying } from '@/viewModules/player/reactive'

const BUTTON_ICON_SIZE = 32
const PLAY_ICON_SIZE = 38

const handlePlayPrev = () => {
  void skipPrev()
}
const handlePlayNext = () => {
  void skipNext()
}
const handleTogglePlay = () => {
  void togglePlay()
}

interface ButtonStyleProps {
  style: ComponentProps<typeof TouchableOpacity>['style']
}

interface ControlButtonProps extends ButtonStyleProps {
  icon: SvgComponent
  size?: number
  onPress: () => void
  accessibilityLabel: string
}

const ControlButton = memo(({ icon, size = BUTTON_ICON_SIZE, style, onPress, accessibilityLabel }: ControlButtonProps) => (
  <TouchableOpacity
    style={style}
    activeOpacity={0.5}
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
  >
    <Icon icon={icon} colorKey="--color-button-font" size={size} />
  </TouchableOpacity>
))

ControlButton.displayName = 'ControlButton'

const PlayPrevBtn = memo(({ style }: ButtonStyleProps) => {
  const t = useI18n()
  return <ControlButton style={style} icon={SkipPrev} onPress={handlePlayPrev} accessibilityLabel={t('player__prev')} />
})

PlayPrevBtn.displayName = 'PlayPrevBtn'

const PlayNextBtn = memo(({ style }: ButtonStyleProps) => {
  const t = useI18n()
  return <ControlButton style={style} icon={SkipNext} onPress={handlePlayNext} accessibilityLabel={t('player__next')} />
})

PlayNextBtn.displayName = 'PlayNextBtn'

const TogglePlayBtn = memo(({ style }: ButtonStyleProps) => {
  const playing = usePlaying()
  const t = useI18n()
  return (
    <ControlButton
      style={style}
      icon={playing ? Pause : Play}
      size={PLAY_ICON_SIZE}
      onPress={handleTogglePlay}
      accessibilityLabel={t(playing ? 'player__pause' : 'player__play')}
    />
  )
})

TogglePlayBtn.displayName = 'TogglePlayBtn'

const ControlBtn = memo(() => {
  const styles = useStyle()
  return (
    <View style={styles.container}>
      {/* <PlayPrevBtn style={styles.btn} /> */}
      <TogglePlayBtn style={styles.btn} />
      {/* <PlayNextBtn style={styles.btn} /> */}
    </View>
  )
})

ControlBtn.displayName = 'ControlBtn'

export default ControlBtn

const useStyle = createStyleHook({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 2,
    // backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  btn: {
    height: '100%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
