import { memo, useMemo, type ComponentProps } from 'react'
import { Animated, ScrollView, TouchableOpacity, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import BackIcon from '@/assets/svgs/back.svg'
import ForwardIcon from '@/assets/svgs/forward.svg'
import Icon from '@/components/base/Icon'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { useCurrentRoute } from '@/navigation/reactive'
import { ONLINE_SCREEN } from '@/navigation/screenNames'
import { PADDING_HORIZONTAL } from '@/shared/constants'
import { useLibrarySelectedListId } from '@/viewModules/page/reactive'
import { useOnlineResourceAvailable } from '@/viewModules/resource/reactive'
import { useColors } from '@/viewModules/theme/reactive'

import { closeHeaderNav, openHeaderNav, selectHeaderNavRoute } from '../actions'
import { NAV_ITEMS, REVERSED_NAV_ITEMS, resolveActiveNavRoute, type HeaderNavPosition } from './navConfig'
import NavItem from './NavItem'

export interface HeaderNavProps {
  position: HeaderNavPosition
  expanded: boolean
  expandedMounted: boolean
  progress: Animated.Value
}

const Nav = memo(({ position, expanded, expandedMounted, progress }: HeaderNavProps) => {
  const styles = useStyle()
  const colors = useColors()
  const t = useI18n()
  const currentRoute = useCurrentRoute()
  const librarySelectedListId = useLibrarySelectedListId()
  const onlineResourceAvailable = useOnlineResourceAvailable()
  const activeRoute = resolveActiveNavRoute(currentRoute, librarySelectedListId)
  const items = useMemo(() => {
    const base = position === 'left' ? NAV_ITEMS : REVERSED_NAV_ITEMS
    if (onlineResourceAvailable) return base
    return base.filter((item) => item.route !== ONLINE_SCREEN)
  }, [onlineResourceAvailable, position])
  const activeItem = useMemo(() => items.find((item) => item.route === activeRoute) ?? items[0], [activeRoute, items])

  const collapsedAnimatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: progress.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [1, 0, 0],
      }),
      transform: [
        {
          translateX: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, position === 'left' ? -8 : 8],
          }),
        },
      ],
    }),
    [progress, position]
  )

  const expandedContentAnimatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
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

  const expandedBgStyle = useMemo<StyleProp<ViewStyle>>(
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

  const activeBackgroundColor = colors['--color-primary-light-300-alpha-700']
  const collapseIcon = position === 'left' ? BackIcon : ForwardIcon
  const collapseButton = (
    <TouchableOpacity
      style={styles.collapseBtn}
      activeOpacity={0.6}
      onPress={closeHeaderNav}
      accessibilityRole="button"
      accessibilityLabel={t('btn_back')}
    >
      <Icon icon={collapseIcon} size={16} colorKey="--color-primary-font" />
    </TouchableOpacity>
  )

  return (
    <>
      <Animated.View pointerEvents={expanded ? 'none' : 'auto'} style={[styles.collapsed, collapsedAnimatedStyle]}>
        <TouchableOpacity
          style={styles.collapsedButton}
          activeOpacity={0.6}
          onPress={openHeaderNav}
          accessibilityRole="button"
          accessibilityLabel={t(activeItem.label)}
        >
          {position === 'right' ? <Icon icon={BackIcon} size={16} colorKey="--color-primary-font" /> : null}
          <Text size={14} colorKey="--color-primary-font" numberOfLines={1} style={styles.collapsedText}>
            {t(activeItem.label)}
          </Text>
          {position === 'left' ? <Icon icon={ForwardIcon} size={16} colorKey="--color-primary-font" /> : null}
        </TouchableOpacity>
      </Animated.View>
      {expandedMounted ? (
        <Animated.View pointerEvents={expanded ? 'auto' : 'none'} style={styles.expandedContainer}>
          <Animated.View pointerEvents="none" style={expandedBgStyle} />
          <Animated.View style={[styles.expandedContent, expandedContentAnimatedStyle]}>
            {position === 'right' ? collapseButton : null}
            <ScrollView
              horizontal
              bounces={false}
              showsHorizontalScrollIndicator={false}
              style={styles.itemsScroll}
              contentContainerStyle={itemsContentStyle}
            >
              {items.map((item) => (
                <NavItem
                  key={item.route}
                  route={item.route}
                  label={t(item.label)}
                  icon={item.icon}
                  active={item.route === activeRoute}
                  activeBackgroundColor={activeBackgroundColor}
                  onSelect={selectHeaderNavRoute}
                />
              ))}
            </ScrollView>
            {position === 'left' ? collapseButton : null}
          </Animated.View>
        </Animated.View>
      ) : null}
    </>
  )
})

Nav.displayName = 'HeaderNav'

export default Nav

const useStyle = createStyleHook({
  collapsed: {
    flexShrink: 1,
    minWidth: 0,
  },
  collapsedButton: {
    height: 34,
    maxWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  collapsedText: {
    flexShrink: 1,
  },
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
