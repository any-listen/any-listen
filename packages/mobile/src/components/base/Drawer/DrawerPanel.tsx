import { memo, useMemo, type ComponentProps, type ReactNode } from 'react'
import { Animated, View, type PanResponder, type StyleProp, type ViewStyle } from 'react-native'

import { styles } from './styles'
import type { DrawerSide } from './types'

type PanHandlers = ReturnType<typeof PanResponder.create>['panHandlers']

export interface DrawerPanelProps {
  side: DrawerSide
  visible: boolean
  width: number
  backgroundColor: string
  shadowColor: string
  progress: Animated.Value
  mounted: boolean
  panHandlers?: PanHandlers
  children?: ReactNode
}

/**
 * 抽屉面板：位移由 progress 通过 native driver 驱动，拖拽过程只在原生层更新。
 */
export const DrawerPanel = memo(
  ({ side, visible, width, backgroundColor, shadowColor, progress, mounted, panHandlers, children }: DrawerPanelProps) => {
    const translateX = useMemo(
      () =>
        progress.interpolate({
          inputRange: [0, 1],
          outputRange: [side === 'left' ? -width : width, 0],
        }),
      [progress, side, width]
    )

    const panelAnimatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
      () => ({
        transform: [{ translateX }],
      }),
      [translateX]
    )

    const panelStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.panel,
        side === 'left' ? styles.panelLeft : styles.panelRight,
        {
          width,
          backgroundColor,
        },
        visible
          ? {
              boxShadow: [
                {
                  offsetX: side === 'left' ? 2 : -2,
                  offsetY: 0,
                  blurRadius: 12,
                  spreadDistance: 0,
                  color: shadowColor,
                },
              ],
            }
          : null,
      ],
      [backgroundColor, shadowColor, side, visible, width]
    )

    const handlers = panHandlers ?? {}

    return (
      <Animated.View pointerEvents={visible ? 'auto' : 'none'} style={[panelStyle, panelAnimatedStyle]} {...handlers}>
        {mounted ? <View style={styles.content}>{children}</View> : null}
      </Animated.View>
    )
  }
)

DrawerPanel.displayName = 'DrawerPanel'
