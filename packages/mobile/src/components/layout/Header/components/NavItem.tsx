import { memo, useCallback, useMemo } from 'react'
import { TouchableOpacity, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Icon, { type SvgComponent } from '@/components/base/Icon'
import Text from '@/components/base/Text'
import { BORDER_RADIUS } from '@/shared/constants'

import type { NavRoute } from './navConfig'

export interface NavItemProps {
  route: NavRoute
  label: string
  icon: SvgComponent
  active: boolean
  activeBackgroundColor: string
  width?: number
  onSelect: (route: NavRoute) => void
}

const NavItem = memo(({ route, label, icon, active, activeBackgroundColor, width, onSelect }: NavItemProps) => {
  const styles = useStyle()
  const handlePress = useCallback(() => {
    onSelect(route)
  }, [onSelect, route])

  const itemStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.item,
      width != null ? { width } : styles.itemFlexible,
      active ? { backgroundColor: activeBackgroundColor } : null,
    ],
    [styles, width, active, activeBackgroundColor]
  )

  return (
    <TouchableOpacity
      style={itemStyle}
      activeOpacity={0.6}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
    >
      <Icon icon={icon} size={20} colorKey="--color-primary-font" />
      <Text size={11} colorKey="--color-primary-font" numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  )
})

NavItem.displayName = 'HeaderNavItem'

export default NavItem

const useStyle = createStyleHook({
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minWidth: 56,
    maxWidth: 90,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS,
  },
  itemFlexible: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
  },
})
