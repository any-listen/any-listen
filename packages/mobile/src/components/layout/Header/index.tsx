import { memo, useCallback, useMemo, type ComponentProps } from 'react'
import { Animated, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { createStyleHook } from '@/app/hooks'
import { HEADER_HEIGHT, PADDING_HORIZONTAL } from '@/shared/constants'
import { useHeaderVisible } from '@/viewModules/page/reactive'
import { setHeaderRect } from '@/viewModules/page/store/commit'
import { useSettingValue } from '@/viewModules/setting/reactive'

import { useVisibilityAnimation } from '../hooks/useVisibilityAnimation'
import Background from './components/Background'
import Nav from './components/Nav'
import Search, { type SearchProps } from './components/Search'
import { useHeaderNav } from './hooks/useHeaderNav'

const HIDE_EXTRA_OFFSET = 8

export type HeaderProps = SearchProps

const Header = memo(({ onSearchSubmit }: HeaderProps) => {
  const styles = useStyle()
  const insets = useSafeAreaInsets()
  const headerVisible = useHeaderVisible()
  const navPosition = useSettingValue('common.navPosition')
  const { expanded: navExpanded, progress: navProgress, expandedMounted: navExpandedMounted } = useHeaderNav(headerVisible)

  const searchOpacity = useMemo(
    () =>
      navProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 0],
      }),
    [navProgress]
  )

  const handleHeaderLayout = useCallback((event: LayoutChangeEvent) => {
    const { x, y, width, height } = event.nativeEvent.layout
    setHeaderRect({ x, y, width, height })
  }, [])

  // 淡出动画挂在 SearchInput 的内容容器上（该容器包含下拉列表），
  // 避免搜索区外层成为高度受限的原生视图导致下拉区域的触摸被下层页面接管
  const searchContentStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({ opacity: searchOpacity }),
    [searchOpacity]
  )

  const headerHeight = styles.bar.height + insets.top
  const hideOffset = -(headerHeight + HIDE_EXTRA_OFFSET)
  const visibilityStyle = useVisibilityAnimation(headerVisible, hideOffset)

  const headerAreaStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.headerArea, { height: headerHeight, paddingTop: insets.top }],
    [styles, headerHeight, insets.top]
  )

  const rootStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => [styles.container, visibilityStyle],
    [styles, visibilityStyle]
  )

  return (
    <Animated.View style={rootStyle} pointerEvents={headerVisible ? 'box-none' : 'none'}>
      <View pointerEvents="box-none" style={headerAreaStyle} onLayout={handleHeaderLayout}>
        <Background />
        <View style={styles.bar}>
          {navPosition === 'left' ? (
            <Nav position="left" expanded={navExpanded} expandedMounted={navExpandedMounted} progress={navProgress} />
          ) : null}
          <View style={styles.searchWrapper} pointerEvents={navExpanded ? 'none' : 'auto'}>
            <Search onSearchSubmit={onSearchSubmit} contentStyle={searchContentStyle} />
          </View>
          {navPosition === 'right' ? (
            <Nav position="right" expanded={navExpanded} expandedMounted={navExpandedMounted} progress={navProgress} />
          ) : null}
        </View>
      </View>
    </Animated.View>
  )
})

Header.displayName = 'Header'

export default Header

const useStyle = createStyleHook({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
    elevation: 10,
  },
  headerArea: {
    position: 'relative',
  },
  bar: {
    height: HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: PADDING_HORIZONTAL,
  },
  searchWrapper: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
  },
})
