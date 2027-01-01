import { memo, useEffect, useMemo, useState, type ComponentProps } from 'react'
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { createStyleHook, useWindowSize } from '@/app/hooks'
import AngleRightIcon from '@/assets/svgs/angle-right-solid.svg'
import Icon from '@/components/base/Icon'
import Text from '@/components/base/Text'
import { usePlayerMetrics } from '@/components/layout/Player/hooks/usePlayerMetrics'
import { PLAYER_PANEL_RADIUS } from '@/components/layout/Player/shared'
import { useI18n } from '@/i18n'
import { scaleSizeW } from '@/shared/pixelRatio'
import { useColors } from '@/viewModules/theme/reactive'

import GuideCard from './GuideCard'
import GuideOverlay from './GuideOverlay'
import { easeInOutQuad, easeLinear, easeOutQuad } from './shared'

const PLAYER_CONTAINER_MARGIN = 10
const CARD_GAP = 16
const HORIZONTAL_MOVE_DURATION = 1000
const VERTICAL_MOVE_DURATION = 1200
const VERTICAL_OPACITY_IN_DURATION = 260
const HORIZONTAL_MOVE_DISTANCE = 14
const HINT_AREA_WIDTH = 48
const VERTICAL_MOVE_RANGE = 7
const TAP_RIPPLE_DURATION = 760
const TAP_RIPPLE_PAUSE = 400
const LONG_PRESS_OPACITY_IN_DURATION = 180
const LONG_PRESS_FILL_DURATION = 900
const LONG_PRESS_FILL_OUT_DURATION = 240

const createPlayerBarMaskPath = (
  screenWidth: number,
  screenHeight: number,
  bar: { x: number; y: number; width: number; height: number }
) => {
  const maxRadius = Math.min(bar.width, bar.height) / 2
  const topLeft = Math.min(PLAYER_PANEL_RADIUS.borderTopLeftRadius, maxRadius)
  const topRight = Math.min(PLAYER_PANEL_RADIUS.borderTopRightRadius, maxRadius)
  const bottomRight = Math.min(PLAYER_PANEL_RADIUS.borderBottomRightRadius, maxRadius)
  const bottomLeft = Math.min(PLAYER_PANEL_RADIUS.borderBottomLeftRadius, maxRadius)
  const { x, y, width, height } = bar
  return [
    `M0 0H${screenWidth}V${screenHeight}H0Z`,
    `M${x + topLeft} ${y}`,
    `H${x + width - topRight}`,
    `A${topRight} ${topRight} 0 0 1 ${x + width} ${y + topRight}`,
    `V${y + height - bottomRight}`,
    `A${bottomRight} ${bottomRight} 0 0 1 ${x + width - bottomRight} ${y + height}`,
    `H${x + bottomLeft}`,
    `A${bottomLeft} ${bottomLeft} 0 0 1 ${x} ${y + height - bottomLeft}`,
    `V${y + topLeft}`,
    `A${topLeft} ${topLeft} 0 0 1 ${x + topLeft} ${y}`,
    'Z',
  ].join('')
}

export interface PlayerBarGuideProps {
  onClose: () => void
}

const PlayerBarGuide = memo(({ onClose }: PlayerBarGuideProps) => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()
  const windowSize = useWindowSize()
  const { barHeight, bottomOffset } = usePlayerMetrics()
  const [horizontalProgress] = useState(() => new Animated.Value(0))
  const [verticalProgress] = useState(() => new Animated.Value(0))
  const [verticalOpacity] = useState(() => new Animated.Value(0))
  const [tapRippleProgress] = useState(() => new Animated.Value(0))
  const [longPressFillProgress] = useState(() => new Animated.Value(0))
  const [longPressFillOpacity] = useState(() => new Animated.Value(0))

  useEffect(() => {
    const horizontalAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(horizontalProgress, {
          toValue: 1,
          duration: HORIZONTAL_MOVE_DURATION,
          easing: easeInOutQuad,
          useNativeDriver: true,
        }),
        Animated.timing(horizontalProgress, {
          toValue: 0,
          duration: HORIZONTAL_MOVE_DURATION,
          easing: easeInOutQuad,
          useNativeDriver: true,
        }),
      ])
    )
    const verticalAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(verticalOpacity, {
          toValue: 1,
          duration: VERTICAL_OPACITY_IN_DURATION,
          easing: easeOutQuad,
          useNativeDriver: true,
        }),
        Animated.parallel([
          Animated.timing(verticalProgress, {
            toValue: 1,
            duration: VERTICAL_MOVE_DURATION,
            easing: easeOutQuad,
            useNativeDriver: true,
          }),
          Animated.timing(verticalOpacity, {
            toValue: 0,
            duration: VERTICAL_MOVE_DURATION,
            easing: easeLinear,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(verticalProgress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    )
    horizontalAnimation.start()
    verticalAnimation.start()
    return () => {
      horizontalAnimation.stop()
      verticalAnimation.stop()
    }
  }, [horizontalProgress, verticalOpacity, verticalProgress])

  useEffect(() => {
    const tapRippleAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(tapRippleProgress, {
          toValue: 1,
          duration: TAP_RIPPLE_DURATION,
          easing: easeOutQuad,
          useNativeDriver: true,
        }),
        Animated.timing(tapRippleProgress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
        Animated.delay(TAP_RIPPLE_PAUSE),
      ])
    )
    const longPressAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(longPressFillOpacity, {
          toValue: 1,
          duration: LONG_PRESS_OPACITY_IN_DURATION,
          easing: easeOutQuad,
          useNativeDriver: true,
        }),
        Animated.timing(longPressFillProgress, {
          toValue: 1,
          duration: LONG_PRESS_FILL_DURATION,
          easing: easeLinear,
          useNativeDriver: true,
        }),
        Animated.timing(longPressFillOpacity, {
          toValue: 0,
          duration: LONG_PRESS_FILL_OUT_DURATION,
          easing: easeLinear,
          useNativeDriver: true,
        }),
        Animated.timing(longPressFillProgress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
        Animated.delay(TAP_RIPPLE_PAUSE),
      ])
    )
    tapRippleAnimation.start()
    longPressAnimation.start()
    return () => {
      tapRippleAnimation.stop()
      longPressAnimation.stop()
    }
  }, [longPressFillOpacity, longPressFillProgress, tapRippleProgress])

  const horizontalDotStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: horizontalProgress.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [0.35, 1, 0.35],
      }),
      transform: [
        {
          translateX: horizontalProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [-HORIZONTAL_MOVE_DISTANCE, HORIZONTAL_MOVE_DISTANCE],
          }),
        },
      ],
    }),
    [horizontalProgress]
  )

  const verticalArrowStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: verticalOpacity,
      transform: [
        {
          translateY: verticalProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [VERTICAL_MOVE_RANGE, -VERTICAL_MOVE_RANGE],
          }),
        },
      ],
    }),
    [verticalOpacity, verticalProgress]
  )

  const tapRippleStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: tapRippleProgress.interpolate({
        inputRange: [0, 0.35, 1],
        outputRange: [0.85, 0.5, 0],
      }),
      transform: [
        {
          scale: tapRippleProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [0.5, 1.3],
          }),
        },
      ],
    }),
    [tapRippleProgress]
  )

  const longPressFillStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: longPressFillOpacity,
      transform: [
        {
          scale: longPressFillProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [0.2, 1],
          }),
        },
      ],
    }),
    [longPressFillOpacity, longPressFillProgress]
  )

  const barInsetX = scaleSizeW(PLAYER_CONTAINER_MARGIN)
  const barTop = Math.max(0, windowSize.height - bottomOffset - barHeight)
  const barWidth = Math.max(0, windowSize.width - barInsetX * 2)

  const maskPath = useMemo(
    () =>
      createPlayerBarMaskPath(windowSize.width, windowSize.height, {
        x: barInsetX,
        y: barTop,
        width: barWidth,
        height: barHeight,
      }),
    [barHeight, barInsetX, barTop, barWidth, windowSize.height, windowSize.width]
  )
  const highlightStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.highlight,
      {
        top: barTop,
        left: barInsetX,
        width: barWidth,
        height: barHeight,
        borderColor: colors['--color-primary'],
        ...PLAYER_PANEL_RADIUS,
      },
    ],
    [barHeight, barInsetX, barTop, barWidth, colors, styles.highlight]
  )
  const cardWrapStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.cardWrap, { bottom: bottomOffset + barHeight + CARD_GAP }],
    [barHeight, bottomOffset, styles.cardWrap]
  )

  return (
    <GuideOverlay onClose={onClose}>
      <Svg pointerEvents="none" width={windowSize.width} height={windowSize.height} style={styles.mask}>
        <Path d={maskPath} fill="rgba(0, 0, 0, 0.55)" fillRule="evenodd" />
      </Svg>
      <View pointerEvents="none" style={highlightStyle} />
      <View pointerEvents="none" style={cardWrapStyle}>
        <GuideCard title={t('novice_guide.player_bar_title')}>
          <View style={styles.hints}>
            <View style={styles.hintRow}>
              <View style={styles.hintArea}>
                <View style={[styles.hintArrow, styles.hintArrowLeft]}>
                  <View style={styles.rotate180}>
                    <Icon icon={AngleRightIcon} size={11} colorKey="--color-font-label" />
                  </View>
                </View>
                <Animated.View
                  style={[styles.horizontalDot, { backgroundColor: colors['--color-primary'] }, horizontalDotStyle]}
                />
                <View style={[styles.hintArrow, styles.hintArrowRight]}>
                  <Icon icon={AngleRightIcon} size={11} colorKey="--color-font-label" />
                </View>
              </View>
              <Text size={13} style={styles.hintText}>
                {t('novice_guide.player_bar_swipe_horizontal')}
              </Text>
            </View>
            <View style={styles.hintRow}>
              <View style={styles.hintArea}>
                <Animated.View style={verticalArrowStyle}>
                  <View style={styles.rotateUp}>
                    <Icon icon={AngleRightIcon} size={12} colorKey="--color-primary" />
                  </View>
                </Animated.View>
              </View>
              <Text size={13} style={styles.hintText}>
                {t('novice_guide.player_bar_swipe_up')}
              </Text>
            </View>
            <View style={styles.hintRow}>
              <View style={styles.hintArea}>
                <Animated.View style={[styles.tapRipple, { borderColor: colors['--color-primary'] }, tapRippleStyle]} />
                <View style={[styles.gestureDot, { backgroundColor: colors['--color-primary'] }]} />
              </View>
              <Text size={13} style={styles.hintText}>
                {t('novice_guide.player_bar_tap')}
              </Text>
            </View>
            <View style={styles.hintRow}>
              <View style={styles.hintArea}>
                <Animated.View
                  style={[styles.longPressFill, { backgroundColor: colors['--color-primary-alpha-600'] }, longPressFillStyle]}
                />
                <View style={[styles.gestureDot, { backgroundColor: colors['--color-primary'] }]} />
              </View>
              <Text size={13} style={styles.hintText}>
                {t('novice_guide.player_bar_long_press')}
              </Text>
            </View>
          </View>
        </GuideCard>
      </View>
    </GuideOverlay>
  )
})

PlayerBarGuide.displayName = 'PlayerBarGuide'

export default PlayerBarGuide

const useStyles = createStyleHook({
  mask: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  highlight: {
    position: 'absolute',
    borderWidth: 2,
  },
  cardWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  hints: {
    gap: 8,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hintText: {
    flex: 1,
    lineHeight: 19,
  },
  hintArea: {
    width: HINT_AREA_WIDTH,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  hintArrow: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  hintArrowLeft: {
    left: 0,
  },
  hintArrowRight: {
    right: 0,
  },
  rotate180: {
    transform: [{ rotate: '180deg' }],
  },
  rotateUp: {
    transform: [{ rotate: '-90deg' }],
  },
  tapRipple: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
  },
  longPressFill: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  gestureDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
})
