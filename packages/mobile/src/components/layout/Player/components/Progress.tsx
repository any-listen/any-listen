import { memo, useMemo } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useBuffered, useDuration, useProgress } from '@/viewModules/player/reactive'
import { useColors } from '@/viewModules/theme/reactive'

interface BarProps {
  barStyle: StyleProp<ViewStyle>
  backgroundColor: string
}

const BufferedBar = memo(({ barStyle, backgroundColor }: BarProps) => {
  const buffered = useBuffered()
  const duration = useDuration()
  const progress = duration.duration ? (buffered / duration.duration) * 100 : 0
  const style = useMemo<StyleProp<ViewStyle>>(
    () => [barStyle, { backgroundColor, width: `${progress}%` }],
    [barStyle, backgroundColor, progress]
  )
  return <View style={style} />
})

BufferedBar.displayName = 'BufferedBar'

const PlayedBar = memo(({ barStyle, backgroundColor }: BarProps) => {
  const progress = useProgress()
  const style = useMemo<StyleProp<ViewStyle>>(
    () => [barStyle, { backgroundColor, width: `${progress.progress * 100}%` }],
    [barStyle, backgroundColor, progress.progress]
  )
  return <View style={style} />
})

PlayedBar.displayName = 'PlayedBar'

const Progress = memo(() => {
  const styles = useStyle()
  const colors = useColors()
  return (
    <View pointerEvents="none" style={styles.progress}>
      <View style={styles.progressBar} />
      <BufferedBar barStyle={styles.progressBar} backgroundColor={colors['--color-primary-light-600-alpha-900']} />
      <PlayedBar barStyle={styles.progressBar} backgroundColor={colors['--color-primary-light-300-alpha-900']} />
    </View>
  )
})

Progress.displayName = 'Progress'

export default Progress

const useStyle = createStyleHook({
  progress: {
    flex: 1,
    // backgroundColor: 'rgba(0,0,0,0.2)',
    zIndex: 1,
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 0,
    right: 0,
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
    position: 'absolute',
    width: '100%',
    left: 0,
    top: 0,
  },
})
