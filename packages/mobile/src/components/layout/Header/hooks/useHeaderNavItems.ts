import { useMemo } from 'react'

import { useCurrentRoute } from '@/navigation/reactive'
import { ONLINE_SCREEN } from '@/navigation/screenNames'
import { useLibrarySelectedListId } from '@/viewModules/page/reactive'
import { useOnlineResourceAvailable } from '@/viewModules/resource/reactive'

import { NAV_ITEMS, REVERSED_NAV_ITEMS, resolveActiveNavRoute, type HeaderNavPosition } from '../components/navConfig'

/**
 * 派生 Header 导航栏数据：
 * - 按位置选择条目顺序
 * - 在线资源不可用时隐藏在线资源入口
 * - 依据当前路由与曲库选中列表解析高亮项
 */
export const useHeaderNavItems = (position: HeaderNavPosition) => {
  const currentRoute = useCurrentRoute()
  const librarySelectedListId = useLibrarySelectedListId()
  const onlineResourceAvailable = useOnlineResourceAvailable()

  const activeRoute = useMemo(
    () => resolveActiveNavRoute(currentRoute, librarySelectedListId),
    [currentRoute, librarySelectedListId]
  )

  const items = useMemo(() => {
    const base = position === 'left' ? NAV_ITEMS : REVERSED_NAV_ITEMS
    if (onlineResourceAvailable) return base
    return base.filter((item) => item.route !== ONLINE_SCREEN)
  }, [onlineResourceAvailable, position])

  const activeItem = useMemo(() => items.find((item) => item.route === activeRoute) ?? items[0], [activeRoute, items])

  return { items, activeRoute, activeItem }
}
