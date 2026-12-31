import { memo, useMemo } from 'react'
import type { Animated } from 'react-native'

import { useI18n } from '@/i18n'
import { useColors } from '@/viewModules/theme/reactive'

import { closeHeaderNav, openHeaderNav, selectHeaderNavRoute } from '../actions'
import { useHeaderNavItems } from '../hooks/useHeaderNavItems'
import NavCollapsed from './NavCollapsed'
import type { HeaderNavPosition } from './navConfig'
import NavExpanded from './NavExpanded'

export interface HeaderNavProps {
  position: HeaderNavPosition
  expanded: boolean
  expandedMounted: boolean
  progress: Animated.Value
}

const Nav = memo(({ position, expanded, expandedMounted, progress }: HeaderNavProps) => {
  const t = useI18n()
  const colors = useColors()
  const { items, activeRoute, activeItem } = useHeaderNavItems(position)

  const navItems = useMemo(
    () =>
      items.map((item) => ({
        route: item.route,
        label: t(item.label),
        icon: item.icon,
      })),
    [items, t]
  )
  const activeLabel = t(activeItem.label)
  const activeBackgroundColor = colors['--color-primary-light-300-alpha-700']
  const collapseLabel = t('btn_back')

  return (
    <>
      <NavCollapsed position={position} expanded={expanded} progress={progress} label={activeLabel} onPress={openHeaderNav} />
      {expandedMounted ? (
        <NavExpanded
          position={position}
          expanded={expanded}
          progress={progress}
          items={navItems}
          activeRoute={activeRoute}
          activeBackgroundColor={activeBackgroundColor}
          collapseLabel={collapseLabel}
          onSelect={selectHeaderNavRoute}
          onCollapse={closeHeaderNav}
        />
      ) : null}
    </>
  )
})

Nav.displayName = 'HeaderNav'

export default Nav
