import { memo, useMemo, type ComponentProps } from 'react'
import { Animated, Pressable, StyleSheet } from 'react-native'

import { styles } from './styles'

export interface DrawerBackdropProps {
  visible: boolean
  progress: Animated.Value
  maxOpacity: number
  closeOnBackdropPress: boolean
  onPress: () => void
}

/**
 * 遮罩层：直接由 progress 驱动透明度，避免拖拽过程触发 React 重渲染。
 */
export const DrawerBackdrop = memo(({ visible, progress, maxOpacity, closeOnBackdropPress, onPress }: DrawerBackdropProps) => {
  const opacity = useMemo(
    () =>
      progress.interpolate({
        inputRange: [0, 1],
        outputRange: [0, maxOpacity],
      }),
    [maxOpacity, progress]
  )

  const backdropStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(() => [styles.backdrop, { opacity }], [opacity])

  return (
    <Animated.View pointerEvents={visible ? 'auto' : 'none'} style={backdropStyle}>
      {closeOnBackdropPress ? <Pressable style={StyleSheet.absoluteFill} onPress={onPress} /> : null}
    </Animated.View>
  )
})

DrawerBackdrop.displayName = 'DrawerBackdrop'
