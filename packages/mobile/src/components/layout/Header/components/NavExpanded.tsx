import { memo, useCallback, useMemo, useState, type ComponentProps } from 'react'
import { Animated, ScrollView, TouchableOpacity, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import BackIcon from '@/assets/svgs/back.svg'
import ForwardIcon from '@/assets/svgs/forward.svg'
import Icon, { type SvgComponent } from '@/components/base/Icon'
import { PADDING_HORIZONTAL } from '@/shared/constants'

import type { HeaderNavPosition, NavRoute } from './navConfig'
import NavItem from './NavItem'

export interface NavExpandedItem {
  route: NavRoute
  label: string
  icon: SvgComponent
}

export interface NavExpandedProps {
  position: HeaderNavPosition
  expanded: boolean
  progress: Animated.Value
  items: readonly NavExpandedItem[]
  activeRoute: NavRoute
  activeBackgroundColor: string
  collapseLabel: string
  onSelect: (route: NavRoute) => void
  onCollapse: () => void
}

// 展开态子树包含 ScrollView 与导航项列表，容器因曲库选中列表等无关状态重渲染时 props 保持稳定，memo 可整块跳过
const NavExpanded = memo(
  ({
    position,
    expanded,
    progress,
    items,
    activeRoute,
    activeBackgroundColor,
    collapseLabel,
    onSelect,
    onCollapse,
  }: NavExpandedProps) => {
    const styles = useStyle()

    const [viewportWidth, setViewportWidth] = useState(0)
    const handleItemsLayout = useCallback((e: LayoutChangeEvent) => {
      const width = e.nativeEvent.layout.width
      setViewportWidth((prev) => (prev === width ? prev : width))
    }, [])

    // 间距与内边距均取自 itemsContent 样式，再按条目数等分，保证每个导航项宽度一致
    const itemWidth = useMemo(() => {
      if (!viewportWidth || !items.length) return undefined
      const gap = styles.itemsContent.gap
      const padding = styles.itemsContent.paddingHorizontal
      const available =
        viewportWidth - (typeof padding === 'number' ? padding : 0) * 2 - (typeof gap === 'number' ? gap : 0) * (items.length - 1)
      return Math.max(available / items.length, 0)
    }, [viewportWidth, items.length, styles])

    const contentAnimatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
      () => ({
        opacity: progress.interpolate({
          inputRange: [0, 0.35, 1],
          outputRange: [0, 0, 1],
        }),
        transform: [
          {
            translateX: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [position === 'left' ? -12 : 12, 0],
            }),
          },
        ],
      }),
      [progress, position]
    )

    const bgStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.expandedBg,
        {
          transformOrigin: position === 'left' ? 'left center' : 'right center',
          transform: [{ scaleX: progress }],
        },
      ],
      [styles, position, progress]
    )

    const itemsContentStyle = useMemo<StyleProp<ViewStyle>>(
      () => [styles.itemsContent, position === 'left' ? styles.itemsContentLeft : styles.itemsContentRight],
      [styles, position]
    )

    const collapseIcon = position === 'left' ? BackIcon : ForwardIcon
    const collapseButton = (
      <TouchableOpacity
        style={styles.collapseBtn}
        activeOpacity={0.6}
        onPress={onCollapse}
        accessibilityRole="button"
        accessibilityLabel={collapseLabel}
      >
        <Icon icon={collapseIcon} size={16} colorKey="--color-primary-font" />
      </TouchableOpacity>
    )

    return (
      <Animated.View pointerEvents={expanded ? 'auto' : 'none'} style={styles.expandedContainer}>
        <Animated.View pointerEvents="none" style={bgStyle} />
        <Animated.View style={[styles.expandedContent, contentAnimatedStyle]}>
          {position === 'right' ? collapseButton : null}
          <ScrollView
            horizontal
            bounces={false}
            showsHorizontalScrollIndicator={false}
            style={styles.itemsScroll}
            contentContainerStyle={itemsContentStyle}
            onLayout={handleItemsLayout}
          >
            {items.map((item) => (
              <NavItem
                key={item.route}
                route={item.route}
                label={item.label}
                icon={item.icon}
                active={item.route === activeRoute}
                activeBackgroundColor={activeBackgroundColor}
                width={itemWidth}
                onSelect={onSelect}
              />
            ))}
          </ScrollView>
          {position === 'left' ? collapseButton : null}
        </Animated.View>
      </Animated.View>
    )
  }
)

NavExpanded.displayName = 'HeaderNavExpanded'

export default NavExpanded

const useStyle = createStyleHook({
  expandedContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
    elevation: 2,
    justifyContent: 'center',
  },
  expandedBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  expandedContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: PADDING_HORIZONTAL,
  },
  itemsScroll: {
    flex: 1,
    minWidth: 0,
  },
  itemsContent: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 2,
  },
  itemsContentLeft: {
    justifyContent: 'flex-start',
  },
  itemsContentRight: {
    justifyContent: 'flex-end',
  },
  collapseBtn: {
    width: 34,
    height: 34,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
