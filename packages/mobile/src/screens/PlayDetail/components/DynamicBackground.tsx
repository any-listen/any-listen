import { memo, useEffect, useMemo, useState } from 'react'
import { Animated, Easing, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'

import { useWindowSize } from '@/app/hooks'
import ImageBackground from '@/components/base/ImageBackground'
import { proxyServerState } from '@/modules/proxyServer'
import { buildUrl } from '@/shared/tools'
import { useMusicPic } from '@/viewModules/player/reactive'
import { useSettingValue } from '@/viewModules/setting/reactive'
import { useColors } from '@/viewModules/theme/reactive'

const BLUR_RADIUS = 18
const OVERLAY_OPACITY = 0.72

const DynamicBackground = memo(() => {
  const isDynamicBackground = useSettingValue('playDetail.isDynamicBackground')
  const musicPic = useMusicPic()
  const colors = useColors()
  const windowSize = useWindowSize()

  const picSrc = useMemo(() => (musicPic ? buildUrl(musicPic, proxyServerState.host) : null), [musicPic])
  const imageStyle = useMemo(
    () => ({ width: windowSize.rawWidth, height: windowSize.rawHeight }),
    [windowSize.rawHeight, windowSize.rawWidth]
  )
  const overlayStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.overlay, { backgroundColor: colors['--color-content-background'], opacity: OVERLAY_OPACITY }],
    [colors]
  )
  const [picOpacity] = useState(() => new Animated.Value(0))

  useEffect(() => {
    if (!picSrc) return
    picOpacity.setValue(0)
    const animation = Animated.timing(picOpacity, {
      toValue: 1,
      duration: 320,
      easing: Easing.out((value) => Easing.quad(value)),
      useNativeDriver: true,
    })
    animation.start()
    return () => {
      animation.stop()
    }
  }, [picOpacity, picSrc])

  if (!isDynamicBackground || !picSrc) return null

  return (
    <View pointerEvents="none" style={styles.root}>
      <Animated.View style={[styles.imageWrap, { opacity: picOpacity }]}>
        <ImageBackground src={picSrc} blurRadius={BLUR_RADIUS} style={imageStyle} />
      </Animated.View>
      <View style={overlayStyle} />
    </View>
  )
})

DynamicBackground.displayName = 'PlayDetailDynamicBackground'

export default DynamicBackground

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  imageWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
})
