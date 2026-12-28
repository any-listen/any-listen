import { memo, useCallback, useMemo, type ComponentProps } from 'react'
import { Animated, Image as RNImage, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'

import NightLandscape from '@/assets/svgs/night_landscape.svg'
import { useColors } from '@/viewModules/theme/reactive'

import { useCoverCrossfade } from '../hooks/useCoverCrossfade'

/**
 * 播放详情页封面展示，切歌淡入与失败回退逻辑由 useCoverCrossfade 管理。
 */
const CoverImage = memo(() => {
  const colors = useColors()
  const {
    displayedUrl,
    displayedSource,
    incomingSource,
    incoming,
    incomingUrl,
    overlayOpacity,
    handleIncomingLoad,
    handleIncomingError,
    handleDisplayedError,
  } = useCoverCrossfade()

  const handleDisplayedErrorWithUrl = useCallback(() => {
    if (displayedUrl) handleDisplayedError(displayedUrl)
  }, [displayedUrl, handleDisplayedError])
  const handleIncomingLoadWithUrl = useCallback(() => {
    handleIncomingLoad(incomingUrl)
  }, [handleIncomingLoad, incomingUrl])
  const handleIncomingErrorWithUrl = useCallback(() => {
    handleIncomingError(incomingUrl)
  }, [handleIncomingError, incomingUrl])

  const placeholderBackground = colors['--color-primary-light-200-alpha-900']
  const placeholderIconColor = colors['--color-primary-light-400-alpha-400']

  const placeholderStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.layer, styles.placeholder, { backgroundColor: placeholderBackground }],
    [placeholderBackground]
  )
  const incomingImageStyle = useMemo<ComponentProps<typeof Animated.Image>['style']>(
    () => [styles.layer, { opacity: overlayOpacity }],
    [overlayOpacity]
  )
  const placeholderOverlayStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => [styles.layer, styles.placeholder, { backgroundColor: placeholderBackground, opacity: overlayOpacity }],
    [overlayOpacity, placeholderBackground]
  )

  return (
    <View style={styles.root}>
      {displayedSource ? (
        <RNImage source={displayedSource} style={styles.layer} resizeMode="cover" onError={handleDisplayedErrorWithUrl} />
      ) : (
        <View style={placeholderStyle}>
          <NightLandscape width="78%" height="78%" color={placeholderIconColor} />
        </View>
      )}
      {incoming && incomingUrl ? (
        <Animated.Image
          key={incomingUrl}
          source={incomingSource ?? undefined}
          style={incomingImageStyle}
          resizeMode="cover"
          onLoad={handleIncomingLoadWithUrl}
          onError={handleIncomingErrorWithUrl}
        />
      ) : incoming ? (
        <Animated.View pointerEvents="none" style={placeholderOverlayStyle}>
          <NightLandscape width="78%" height="78%" color={placeholderIconColor} />
        </Animated.View>
      ) : null}
    </View>
  )
})

CoverImage.displayName = 'PlayDetailCoverImage'

export default CoverImage

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
