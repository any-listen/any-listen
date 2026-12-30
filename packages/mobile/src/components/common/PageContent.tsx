import { memo, useMemo } from 'react'
import { type ImageStyle, type StyleProp, View, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { createStyleHook, useBgPic, useWindowSize } from '@/app/hooks'
import ImageBackground from '@/components/base/ImageBackground'
import { HEADER_HEIGHT, PLAYER_HEIGHT, PLAYER_MARGIN } from '@/shared/constants'
import { scaleSizeAbsHR } from '@/shared/pixelRatio'
import { useColors } from '@/viewModules/theme/reactive'

interface Props {
  children: React.ReactNode
}

const OVERLAY_OPACITY = 0.76
const MIN_BLUR_RADIUS = 10
const BLUR_SIZE = 18
const THEME_BLUR_RATIO = 0.1

// const CONTENT_GAP = 10
const useFloatingPaddingStyle = createStyleHook({
  padding: {
    paddingTop: HEADER_HEIGHT,
    paddingBottom: PLAYER_HEIGHT + PLAYER_MARGIN,
  },
})
export const useFloatingPadding = () => {
  const styles = useFloatingPaddingStyle()
  const insets = useSafeAreaInsets()

  return useMemo<{ paddingTop: number; paddingBottom: number }>(
    () => ({
      paddingTop: styles.padding.paddingTop + insets.top,
      paddingBottom: styles.padding.paddingBottom + insets.bottom,
    }),
    [styles, insets.top, insets.bottom]
  )
}

const getBlurRadius = () => Math.max(scaleSizeAbsHR(BLUR_SIZE), MIN_BLUR_RADIUS)
const parseThemeBlurRadius = (blur: string) => {
  const value = Number.parseInt(blur, 10)
  return Number.isFinite(value) ? value * THEME_BLUR_RATIO : 0
}

const useStyle = createStyleHook({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    flexDirection: 'column',
  },
})

interface BackgroundProps {
  src: string | null
  blurRadius: number
  width: number
  height: number
  backgroundColor: string
  overlayOpacity: number
}

const Background = memo(({ src, blurRadius, width, height, backgroundColor, overlayOpacity }: BackgroundProps) => {
  const imageStyle = useMemo<ImageStyle>(
    () => ({
      position: 'absolute',
      left: 0,
      top: 0,
      width,
      height,
      backgroundColor,
    }),
    [backgroundColor, height, width]
  )
  const overlayStyle = useMemo<StyleProp<ViewStyle>>(
    () =>
      overlayOpacity > 0
        ? {
            position: 'absolute',
            left: 0,
            top: 0,
            width,
            height,
            backgroundColor,
            opacity: overlayOpacity,
          }
        : null,
    [backgroundColor, height, overlayOpacity, width]
  )

  return (
    <>
      <ImageBackground style={imageStyle} src={src} resizeMode="cover" blurRadius={blurRadius} />
      {overlayStyle ? <View style={overlayStyle} pointerEvents="none" /> : null}
    </>
  )
})
Background.displayName = 'PageBackground'

const PageContent = memo(({ children }: Props) => {
  const styles = useStyle()
  const colors = useColors()
  const windowSize = useWindowSize()
  const pic = useBgPic()

  const blurRadius = useMemo(() => getBlurRadius(), [windowSize])
  const isPic = !!pic
  const backgroundColor = colors['--color-content-background']
  const contentStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.content, isPic ? null : { backgroundColor: colors['--color-main-background'] }],
    [styles, colors, isPic]
  )

  return (
    <View style={styles.root}>
      <Background
        src={isPic ? pic : colors['--background-image']}
        blurRadius={isPic ? blurRadius : parseThemeBlurRadius(colors['--background-blur'])}
        width={windowSize.rawWidth}
        height={windowSize.rawHeight}
        backgroundColor={backgroundColor}
        overlayOpacity={isPic ? OVERLAY_OPACITY : 0}
      />
      <View style={contentStyle}>{children}</View>
    </View>
  )
})

PageContent.displayName = 'PageContent'

export default PageContent
