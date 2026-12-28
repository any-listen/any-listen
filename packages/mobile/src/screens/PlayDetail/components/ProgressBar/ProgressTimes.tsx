import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'

interface ProgressTimesProps {
  currentTimeLabel: string
  durationLabel: string
}

const ProgressTimes = memo(({ currentTimeLabel, durationLabel }: ProgressTimesProps) => {
  const styles = useStyle()
  return (
    <View style={styles.times}>
      <Text size={13} colorKey="--color-500" numberOfLines={1}>
        {currentTimeLabel}
      </Text>
      <Text size={13} colorKey="--color-500" numberOfLines={1}>
        {durationLabel}
      </Text>
    </View>
  )
})

ProgressTimes.displayName = 'PlayDetailProgressTimes'

export default ProgressTimes

const useStyle = createStyleHook({
  times: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
})
