import { memo } from 'react'
import { TouchableOpacity, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Image from '@/components/base/Image'
import { useMusicInfo } from '@/viewModules/player/reactive'

import { locatePlayingMusic, openPlayDetail } from '../actions'

const Pic = memo(() => {
  const styles = useStyle()
  const musicInfo = useMusicInfo()

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.btn} activeOpacity={0.6} onPress={openPlayDetail} onLongPress={locatePlayingMusic}>
        <Image src={musicInfo.pic} border={false} radius />
      </TouchableOpacity>
    </View>
  )
})

Pic.displayName = 'Pic'

export default Pic

const useStyle = createStyleHook({
  container: {
    height: '100%',
    flexDirection: 'row',
  },
  btn: {
    height: '100%',
    aspectRatio: 1,
  },
})
