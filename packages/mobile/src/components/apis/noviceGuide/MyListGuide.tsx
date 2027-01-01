import { memo, useEffect, useMemo, useState, type ComponentProps } from 'react'
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { createStyleHook, useWindowSize } from '@/app/hooks'
import AngleRightIcon from '@/assets/svgs/angle-right-solid.svg'
import type { DrawerSide } from '@/components/base/Drawer'
import Icon from '@/components/base/Icon'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { useColors } from '@/viewModules/theme/reactive'

import GuideCard from './GuideCard'
import GuideOverlay from './GuideOverlay'
import { easeInOutQuad, easeLinear, easeOutQuad } from './shared'

const SWIPE_DURATION = 1300
const OPACITY_IN_DURATION = 260
const INDICATOR_SIZE = 24
const TRAVEL_DISTANCE_RATIO = 0.3
const CARD_TOP_RATIO = 0.16
const CARD_TOP_MIN = 72
const INDICATOR_TOP_RATIO = 0.62

export interface MyListGuideProps {
  side: DrawerSide
  onClose: () => void
}

const MyListGuide = memo(({ side, onClose }: MyListGuideProps) => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()
  const insets = useSafeAreaInsets()
  const windowSize = useWindowSize()
  const [swipeProgress] = useState(() => new Animated.Value(0))
  const [indicatorOpacity] = useState(() => new Animated.Value(0))

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(indicatorOpacity, {
          toValue: 1,
          duration: OPACITY_IN_DURATION,
          easing: easeOutQuad,
          useNativeDriver: true,
        }),
        Animated.parallel([
          Animated.timing(swipeProgress, {
            toValue: 1,
            duration: SWIPE_DURATION,
            easing: easeInOutQuad,
            useNativeDriver: true,
          }),
          Animated.timing(indicatorOpacity, {
            toValue: 0,
            duration: SWIPE_DURATION,
            easing: easeLinear,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(swipeProgress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    )
    animation.start()
    return () => {
      animation.stop()
    }
  }, [indicatorOpacity, swipeProgress])

  const halfWidth = Math.round(windowSize.width / 2)
  const travelDistance = Math.round(windowSize.width * TRAVEL_DISTANCE_RATIO)
  const indicatorLeft = Math.round(
    (windowSize.width - styles.indicator.width) / 2 + (side === 'left' ? -travelDistance / 2 : travelDistance / 2)
  )

  const indicatorAnimatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: indicatorOpacity,
      transform: [
        {
          translateX: swipeProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, side === 'left' ? travelDistance : -travelDistance],
          }),
        },
      ],
    }),
    [indicatorOpacity, side, travelDistance, swipeProgress]
  )

  const highlightStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.highlight,
      {
        backgroundColor: colors['--color-primary-alpha-800'],
        ...(side === 'left'
          ? {
              left: 0,
              width: halfWidth,
              borderRightWidth: 2,
              borderRightColor: colors['--color-primary'],
            }
          : {
              right: 0,
              width: halfWidth,
              borderLeftWidth: 2,
              borderLeftColor: colors['--color-primary'],
            }),
      },
    ],
    [colors, halfWidth, side, styles.highlight]
  )

  const indicatorStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.indicator,
      {
        top: Math.round(windowSize.height * INDICATOR_TOP_RATIO),
        left: indicatorLeft,
      },
    ],
    [indicatorLeft, styles.indicator, windowSize.height]
  )

  const cardWrapStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.cardWrap,
      {
        top: insets.top + Math.max(CARD_TOP_MIN, Math.round(windowSize.height * CARD_TOP_RATIO)),
      },
    ],
    [insets.top, styles.cardWrap, windowSize.height]
  )

  return (
    <GuideOverlay onClose={onClose}>
      <View pointerEvents="none" style={styles.dim} />
      <View pointerEvents="none" style={highlightStyle} />
      <Animated.View pointerEvents="none" style={[indicatorStyle, indicatorAnimatedStyle]}>
        <View style={side === 'right' ? styles.rotate180 : undefined}>
          <Icon icon={AngleRightIcon} size={INDICATOR_SIZE} color="#ffffff" />
        </View>
      </Animated.View>
      <View pointerEvents="none" style={cardWrapStyle}>
        <GuideCard title={t('novice_guide.my_list_title')}>
          <Text size={13} style={styles.desc}>
            {t('novice_guide.my_list_desc')}
          </Text>
        </GuideCard>
      </View>
    </GuideOverlay>
  )
})

MyListGuide.displayName = 'MyListGuide'

export default MyListGuide

const useStyles = createStyleHook({
  dim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  highlight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  indicator: {
    position: 'absolute',
    width: INDICATOR_SIZE,
    height: INDICATOR_SIZE,
  },
  rotate180: {
    transform: [{ rotate: '180deg' }],
  },
  cardWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  desc: {
    lineHeight: 20,
  },
})
