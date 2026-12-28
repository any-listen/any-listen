import { useCallback, useEffect, useMemo, useState, type ComponentProps } from 'react'
import {
  Animated,
  Easing,
  Modal as RNModal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native'

import { createStyleHook, useWindowSize } from '@/app/hooks'
import { useRegisterModal } from '@/viewModules/page/reactive'
import { useColors } from '@/viewModules/theme/reactive'

import type { MenuItem, MenuList } from './Menu'
import Text from './Text'

/** 触发元素在窗口中的位置 */
export interface DropdownAnchor {
  x: number
  y: number
  width: number
  height: number
}

export interface DropdownProps<T extends string | number = string> {
  /** 菜单锚点（窗口坐标），为 null 时不显示 */
  anchor: DropdownAnchor | null
  menus: MenuList<T>
  onClick?: (item: MenuItem<T>) => void
  onClose: () => void
}

const GAP = 4
const EDGE_GAP = 8
const MIN_WIDTH = 120
const SHOW_DURATION = 160
const HIDE_DURATION = 120
const MENU_SCALE_FROM = 0.8

const cubicEasing = (value: number) => Easing.cubic(value)
const SHOW_EASING = Easing.out(cubicEasing)
const HIDE_EASING = Easing.in(cubicEasing)

function Dropdown<T extends string | number = string>({ anchor, menus, onClick, onClose }: DropdownProps<T>) {
  const styles = useStyles()
  const colors = useColors()
  const windowSize = useWindowSize()
  const visible = !!anchor
  const [rendered, setRendered] = useState(visible)
  const [displayAnchor, setDisplayAnchor] = useState<DropdownAnchor | null>(anchor)
  const [menuSize, setMenuSize] = useState({ width: 0, height: 0 })
  const [progress] = useState(() => new Animated.Value(0))
  useRegisterModal(rendered)

  // 打开时同步最新锚点并保留挂载直至收起动画结束
  if (visible && anchor !== displayAnchor) setDisplayAnchor(anchor)
  if (visible && !rendered) setRendered(true)

  useEffect(() => {
    if (visible) {
      const animation = Animated.timing(progress, {
        toValue: 1,
        duration: SHOW_DURATION,
        easing: SHOW_EASING,
        useNativeDriver: true,
      })
      animation.start()
      return () => {
        animation.stop()
      }
    }
    if (!rendered) return
    const animation = Animated.timing(progress, {
      toValue: 0,
      duration: HIDE_DURATION,
      easing: HIDE_EASING,
      useNativeDriver: true,
    })
    animation.start(({ finished }) => {
      if (finished) setRendered(false)
    })
    return () => {
      animation.stop()
    }
  }, [progress, rendered, visible])

  const handleMenuLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    setMenuSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
  }, [])

  const menuPosition = useMemo(() => {
    if (!displayAnchor) return null
    const { width: menuWidth, height: menuHeight } = menuSize
    const belowTop = displayAnchor.y + displayAnchor.height + GAP
    // 下方空间不足时将菜单翻转到锚点上方
    const flip = menuHeight > 0 && belowTop + menuHeight > windowSize.height - EDGE_GAP
    const top = Math.max(EDGE_GAP, flip ? displayAnchor.y - menuHeight - GAP : belowTop)
    // 默认与触发元素右对齐，未测量宽度时按最小宽度估算，并限制在窗口左右边界内
    const width = menuWidth || MIN_WIDTH
    const anchorRight = displayAnchor.x + displayAnchor.width
    const maxLeft = Math.max(EDGE_GAP, windowSize.width - EDGE_GAP - width)
    const left = Math.min(Math.max(EDGE_GAP, anchorRight - width), maxLeft)
    // 缩放动画以靠近触发元素的一角为原点
    const originX = Math.round(Math.min(100, Math.max(0, ((anchorRight - left) / width) * 100)))
    return { top, left, transformOrigin: `${originX}% ${flip ? '100%' : '0%'}` }
  }, [displayAnchor, menuSize, windowSize.height, windowSize.width])

  const menuStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(() => {
    if (!menuPosition) return undefined
    return [
      styles.menu,
      {
        top: menuPosition.top,
        left: menuPosition.left,
        transformOrigin: menuPosition.transformOrigin,
        maxWidth: Math.max(MIN_WIDTH, windowSize.width - EDGE_GAP * 2),
        backgroundColor: colors['--color-content-background'],
        boxShadow: [
          {
            offsetX: 0,
            offsetY: 2,
            blurRadius: 12,
            spreadDistance: 0,
            color: colors['--color-box-shadow'],
          },
        ],
      },
    ]
  }, [colors, menuPosition, styles.menu, windowSize.width])

  const menuAnimatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: progress,
      transform: [
        {
          scale: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [MENU_SCALE_FROM, 1],
          }),
        },
      ],
    }),
    [progress]
  )

  const dividerStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.divider, { borderTopColor: colors['--color-primary-background-active'] }],
    [colors, styles.divider]
  )

  const handleItemPress = useCallback(
    (item: MenuItem<T>) => {
      if (item.disabled) return
      onClose()
      onClick?.(item)
    },
    [onClick, onClose]
  )

  return (
    <RNModal
      visible={rendered}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.root} pointerEvents={visible ? 'auto' : 'none'}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        {menuPosition ? (
          <Animated.View style={[menuStyle, menuAnimatedStyle]} onLayout={handleMenuLayout}>
            {menus.map((item, index) => {
              if (!item) return <View key={`divider_${index}`} style={dividerStyle} />
              return (
                <TouchableOpacity
                  key={`${item.action}_${index}`}
                  style={[styles.item, item.disabled ? styles.itemDisabled : null]}
                  activeOpacity={0.5}
                  disabled={item.disabled}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !!item.disabled, selected: !!item.selected }}
                  accessibilityLabel={item.label}
                  onPress={() => {
                    handleItemPress(item)
                  }}
                >
                  <Text size={14} colorKey={item.colorKey} numberOfLines={2}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </Animated.View>
        ) : null}
      </View>
    </RNModal>
  )
}

Dropdown.displayName = 'Dropdown'

export default Dropdown

const useStyles = createStyleHook({
  root: {
    flex: 1,
  },
  menu: {
    position: 'absolute',
    minWidth: MIN_WIDTH,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  item: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  itemDisabled: {
    opacity: 0.4,
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
})
