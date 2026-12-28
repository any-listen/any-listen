import { useMemo, type ComponentProps } from 'react'
import { Animated, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useColors } from '@/viewModules/theme/reactive'

import { useThumbScale } from './hooks/useThumbScale'
import { THUMB_SIZE, type ProgressPanHandlers } from './shared'

interface ProgressTrackProps {
  dragging: boolean
  playedRatio: number
  bufferedRatio: number
  panHandlers: ProgressPanHandlers
  onLayout: (event: LayoutChangeEvent) => void
}

const ProgressTrack = ({ dragging, playedRatio, bufferedRatio, panHandlers, onLayout }: ProgressTrackProps) => {
  const styles = useStyle()
  const colors = useColors()
  const thumbScale = useThumbScale(dragging)

  const trackStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.track, { backgroundColor: colors['--color-primary-alpha-800'] }],
    [colors, styles.track]
  )
  const bufferedStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.fill,
      {
        width: `${bufferedRatio * 100}%`,
        backgroundColor: colors['--color-primary-light-600-alpha-900'],
      },
    ],
    [bufferedRatio, colors, styles.fill]
  )
  const playedStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.fill,
      {
        width: `${playedRatio * 100}%`,
        backgroundColor: colors['--color-primary'],
      },
    ],
    [colors, playedRatio, styles.fill]
  )
  const thumbStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => [
      styles.thumb,
      {
        left: `${playedRatio * 100}%`,
        backgroundColor: colors['--color-primary'],
        transform: [{ scale: thumbScale }],
      },
    ],
    [colors, playedRatio, styles.thumb, thumbScale]
  )

  return (
    <View style={styles.touchArea} onLayout={onLayout} {...panHandlers}>
      <View pointerEvents="none" style={trackStyle}>
        <View style={bufferedStyle} />
        <View style={playedStyle} />
      </View>
      <Animated.View pointerEvents="none" style={thumbStyle} />
    </View>
  )
}

ProgressTrack.displayName = 'PlayDetailProgressTrack'

export default ProgressTrack

const useStyle = createStyleHook({
  touchArea: {
    height: 28,
    justifyContent: 'center',
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 2,
  },
  thumb: {
    position: 'absolute',
    top: '50%',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    marginLeft: -THUMB_SIZE / 2,
    marginTop: -THUMB_SIZE / 2,
    borderRadius: THUMB_SIZE / 2,
  },
})
