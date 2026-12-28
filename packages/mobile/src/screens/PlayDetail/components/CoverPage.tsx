import { memo, useMemo, type ComponentProps } from 'react'
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { createStyleHook } from '@/app/hooks'
import { useColors } from '@/viewModules/theme/reactive'

import ActionBar from './ActionBar'
import CoverImage from './CoverImage'
import PlayControls from './PlayControls'
import ProgressBar from './ProgressBar'

const MIN_COVER_SIZE = 120
const MAX_COVER_SIZE = 360

interface CoverPageProps {
  width: number
  height: number
  scrollX: Animated.Value
}

const CoverPage = memo(({ width, height, scrollX }: CoverPageProps) => {
  const styles = useStyle()
  const colors = useColors()
  const insets = useSafeAreaInsets()

  const coverSize = useMemo(() => {
    const byWidth = width - 64
    const byHeight = height * 0.46
    return Math.max(MIN_COVER_SIZE, Math.floor(Math.min(byWidth, byHeight, MAX_COVER_SIZE)))
  }, [height, width])

  const pageStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.page, { width, height }], [height, styles.page, width])

  const innerStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.inner, { paddingBottom: insets.bottom + 8 }],
    [insets.bottom, styles.inner]
  )

  // 从封面页滑向歌词页时的视差与淡出，使用原生驱动避免每帧回调 JS
  const parallaxStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(() => {
    const animWidth = Math.max(width, 1)
    return {
      transform: [
        {
          translateX: scrollX.interpolate({
            inputRange: [0, animWidth],
            outputRange: [0, -animWidth * 0.22],
            extrapolate: 'clamp',
          }),
        },
        {
          scale: scrollX.interpolate({
            inputRange: [0, animWidth],
            outputRange: [1, 0.9],
            extrapolate: 'clamp',
          }),
        },
      ],
      opacity: scrollX.interpolate({
        inputRange: [0, animWidth],
        outputRange: [1, 0.45],
        extrapolate: 'clamp',
      }),
    }
  }, [scrollX, width])

  const coverShadowStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.coverShadow,
      {
        width: coverSize,
        height: coverSize,
        boxShadow: [
          {
            offsetX: 0,
            offsetY: 6,
            blurRadius: 20,
            spreadDistance: 0,
            color: colors['--color-box-shadow'],
          },
        ],
      },
    ],
    [colors, coverSize, styles.coverShadow]
  )

  return (
    <View style={pageStyle}>
      <Animated.View style={[innerStyle, parallaxStyle]}>
        <View style={styles.coverArea}>
          <View style={coverShadowStyle}>
            <View style={styles.coverClip}>
              <CoverImage />
            </View>
          </View>
        </View>
        <ProgressBar />
        <PlayControls />
        <ActionBar />
      </Animated.View>
    </View>
  )
})

CoverPage.displayName = 'PlayDetailCoverPage'

export default CoverPage

const useStyle = createStyleHook({
  page: {
    flexDirection: 'column',
  },
  inner: {
    flex: 1,
    flexDirection: 'column',
  },
  coverArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  coverShadow: {
    borderRadius: 8,
  },
  coverClip: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
})
