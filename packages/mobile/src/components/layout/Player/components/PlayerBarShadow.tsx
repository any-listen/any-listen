import { memo, useMemo, type ComponentProps } from 'react'
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useColors } from '@/viewModules/theme/reactive'

import { createPlayerPanelShadow, PLAYER_PANEL_RADIUS, SHADOW_BLUR_RADIUS } from '../shared'

const SHADOW_CLIP_BLEED = SHADOW_BLUR_RADIUS * 2

interface PlayerBarShadowProps {
  barHeight: number
  drawerOpacity: Animated.AnimatedInterpolation<number>
  swipeShadowOpacity: Animated.AnimatedInterpolation<number>
}

const PlayerBarShadow = memo(({ barHeight, drawerOpacity, swipeShadowOpacity }: PlayerBarShadowProps) => {
  const styles = useStyle()
  const colors = useColors()

  // 抽屉展开时隐藏播放栏的完整阴影，抽屉收起时恢复
  const barBaseShadowOpacity = useMemo(
    () =>
      drawerOpacity.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 0],
        extrapolate: 'clamp',
      }),
    [drawerOpacity]
  )

  const fullShadowOpacity = useMemo(
    () =>
      Animated.add(barBaseShadowOpacity, swipeShadowOpacity).interpolate({
        inputRange: [0, 1],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      }),
    [barBaseShadowOpacity, swipeShadowOpacity]
  )

  // 抽屉展开且未横向滑动时仅保留底部阴影，避免与完整阴影叠加
  const bottomShadowOpacity = useMemo(() => {
    const swipeInvertedOpacity = swipeShadowOpacity.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    })
    // 两个输入值均在 [0, 1] 内，乘积无需再插值即可作为透明度
    return Animated.multiply(drawerOpacity, swipeInvertedOpacity)
  }, [drawerOpacity, swipeShadowOpacity])

  const shadowStyle = useMemo<StyleProp<ViewStyle>>(() => createPlayerPanelShadow(colors['--color-box-shadow']), [colors])

  const fullShadowStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => [styles.fullShadow, shadowStyle, { opacity: fullShadowOpacity }],
    [styles.fullShadow, shadowStyle, fullShadowOpacity]
  )

  const bottomShadowClipStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.bottomShadowClip, { height: barHeight + SHADOW_CLIP_BLEED }],
    [styles.bottomShadowClip, barHeight]
  )

  const bottomShadowStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => [
      styles.bottomShadowInner,
      shadowStyle,
      {
        // 顶部延伸到裁剪区域之外，避免上圆角与两侧阴影残留
        top: -SHADOW_CLIP_BLEED,
        height: barHeight + SHADOW_CLIP_BLEED,
        opacity: bottomShadowOpacity,
      },
    ],
    [styles.bottomShadowInner, shadowStyle, barHeight, bottomShadowOpacity]
  )

  return (
    <>
      <Animated.View pointerEvents="none" style={fullShadowStyle} />
      <View pointerEvents="none" style={bottomShadowClipStyle}>
        <Animated.View pointerEvents="none" style={bottomShadowStyle} />
      </View>
    </>
  )
})

PlayerBarShadow.displayName = 'PlayerBarShadow'

export default PlayerBarShadow

const useStyle = createStyleHook({
  fullShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    ...PLAYER_PANEL_RADIUS,
  },
  bottomShadowClip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  bottomShadowInner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    ...PLAYER_PANEL_RADIUS,
  },
})
