import { memo, useMemo, type ComponentProps } from 'react'
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { createStyleHook } from '@/app/hooks'

import LyricView from './LyricView'
import MiniControlBar from './MiniControlBar'

interface LyricPageProps {
  width: number
  height: number
  active: boolean
  scrollX: Animated.Value
}

const LyricPage = memo(({ width, height, active, scrollX }: LyricPageProps) => {
  const styles = useStyle()
  const insets = useSafeAreaInsets()

  const pageStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.page, { width, height }], [height, styles.page, width])
  const footerStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.footer, { paddingBottom: insets.bottom + 6 }],
    [insets.bottom, styles.footer]
  )
  const contentStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(() => {
    const animWidth = Math.max(width, 1)
    return [
      styles.inner,
      {
        opacity: scrollX.interpolate({
          inputRange: [0, animWidth],
          outputRange: [0.35, 1],
          extrapolate: 'clamp',
        }),
        transform: [
          {
            translateX: scrollX.interpolate({
              inputRange: [0, animWidth],
              outputRange: [animWidth * 0.12, 0],
              extrapolate: 'clamp',
            }),
          },
        ],
      },
    ]
  }, [scrollX, styles.inner, width])

  return (
    <View style={pageStyle}>
      <Animated.View style={contentStyle}>
        <View style={styles.lyricWrap}>
          <LyricView active={active} />
        </View>
        <View style={footerStyle}>
          <MiniControlBar />
        </View>
      </Animated.View>
    </View>
  )
})

LyricPage.displayName = 'PlayDetailLyricPage'

export default LyricPage

const useStyle = createStyleHook({
  page: {
    flexDirection: 'column',
  },
  inner: {
    flex: 1,
    flexDirection: 'column',
  },
  lyricWrap: {
    flex: 1,
    minHeight: 0,
  },
  footer: {
    flexShrink: 0,
    paddingTop: 4,
  },
})
