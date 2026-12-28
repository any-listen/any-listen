import { formatPlayTime2 } from '@any-listen/common/utils'
import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useBuffered, useDuration, useProgress } from '@/viewModules/player/reactive'

import { useSeekGesture } from './hooks/useSeekGesture'
import ProgressTimes from './ProgressTimes'
import ProgressTrack from './ProgressTrack'
import { clampUnit } from './shared'

const ProgressBar = memo(() => {
  const styles = useStyle()
  const progress = useProgress()
  const duration = useDuration()
  const buffered = useBuffered()
  const { dragging, dragRatio, handleLayout, panHandlers } = useSeekGesture(duration.duration)

  const playedRatio = dragging ? dragRatio : clampUnit(progress.progress)
  const bufferedRatio = duration.duration > 0 ? clampUnit(buffered / duration.duration) : 0
  const currentTimeLabel = dragging ? formatPlayTime2(dragRatio * duration.duration) : progress.nowPlayTimeStr

  return (
    <View style={styles.container}>
      <ProgressTrack
        dragging={dragging}
        playedRatio={playedRatio}
        bufferedRatio={bufferedRatio}
        panHandlers={panHandlers}
        onLayout={handleLayout}
      />
      <ProgressTimes currentTimeLabel={currentTimeLabel} durationLabel={duration.label} />
    </View>
  )
})

ProgressBar.displayName = 'PlayDetailProgressBar'

export default ProgressBar

const useStyle = createStyleHook({
  container: {
    paddingHorizontal: 24,
  },
})
