import { memo, useEffect, useMemo, useState, type ComponentProps } from 'react'
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { pageEvent } from '@/viewModules/page/store/event'
import { pageState } from '@/viewModules/page/store/state'
import { useColors } from '@/viewModules/theme/reactive'

const Background = memo(() => {
  const styles = useStyle()
  const colors = useColors()
  const [boxShadowOpacity] = useState(() => new Animated.Value(pageState.headerBoxShadowOpacity))

  useEffect(() => {
    // 直接写入 Animated.Value，避免滚动时通过 React 状态更新触发 Header 子树重渲染
    const unsubscribe = pageEvent.on('headerBoxShadowOpacity', (opacity) => {
      boxShadowOpacity.setValue(opacity)
    })
    boxShadowOpacity.setValue(pageState.headerBoxShadowOpacity)
    return unsubscribe
  }, [boxShadowOpacity])

  const bgStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.bg,
      {
        // 参考 Player 悬浮背景：主背景层 + 0.96 透明度，模拟毛玻璃悬浮效果
        backgroundColor: colors['--color-floating-background'],
      },
    ],
    [styles, colors]
  )

  const boxShadowStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => [
      styles.boxShadow,
      {
        // 边框与阴影透明度跟随粘性头部淡入逐步淡出
        borderBottomColor: colors['--color-primary-dark-200-alpha-900'],
        boxShadow: [
          {
            offsetX: 0,
            offsetY: 0,
            blurRadius: 2,
            spreadDistance: 0,
            color: colors['--color-box-shadow'],
          },
        ],
        opacity: boxShadowOpacity,
      },
    ],
    [styles, colors, boxShadowOpacity]
  )

  return (
    <>
      {/*
        这里不设置 pointerEvents="none"：背景层需要作为 Header 区域的触摸拦截层，
        否则点击输入框与按钮之外的空白区域（含状态栏区域）会穿透到底层页面内容
      */}
      <View style={bgStyle} />
      <Animated.View pointerEvents="none" style={boxShadowStyle} />
    </>
  )
})

Background.displayName = 'HeaderBackground'

export default Background

const useStyle = createStyleHook({
  bg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.96,
  },
  boxShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderBottomWidth: 0.2,
  },
})
