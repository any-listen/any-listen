import { useCallback, useEffect, useRef } from 'react'

import { navigationEvent } from '@/navigation/event'
import { LIBRARY_SCREEN } from '@/navigation/screenNames'
import { navigationState } from '@/navigation/state'
import { setHeaderBoxShadowOpacity } from '@/viewModules/page/store/commit'
import { pageEvent } from '@/viewModules/page/store/event'
import { pageState } from '@/viewModules/page/store/state'

// 我的列表页是启动页，初始导航尚未完成时 currentRoute 为 null，同样视为处于我的列表页
const isLibraryRoute = () => navigationState.currentRoute === null || navigationState.currentRoute === LIBRARY_SCREEN

export const useLibraryHeaderShadow = () => {
  const boxShadowOpacityRef = useRef(1)

  useEffect(() => {
    // 我的列表页在切换到其他页面后仍会留在导航栈中，
    // 只有当前路由确实是我的列表时才写入标题栏阴影，避免覆盖其他页面的阴影设置
    const applyHeaderShadow = () => {
      if (!isLibraryRoute()) return
      // 抽屉打开期间固定显示标题栏阴影，关闭完成后恢复根据列表滚动计算的阴影
      setHeaderBoxShadowOpacity(pageState.libraryMyListDrawerOpen ? 1 : boxShadowOpacityRef.current)
    }
    const unsubscribeRouteFocus = navigationEvent.on('routeFocus', (route) => {
      if (route !== LIBRARY_SCREEN) return
      requestAnimationFrame(applyHeaderShadow)
    })
    const unsubscribeDrawerOpen = pageEvent.on('libraryMyListDrawerOpen', applyHeaderShadow)
    return () => {
      unsubscribeRouteFocus()
      unsubscribeDrawerOpen()
    }
  }, [])

  return useCallback((percent: number) => {
    const opacity = (100 - percent) / 100
    boxShadowOpacityRef.current = opacity
    // 抽屉打开期间固定显示标题栏阴影；列表滚动不覆盖其他页面的阴影
    if (pageState.libraryMyListDrawerOpen || !isLibraryRoute()) return
    setHeaderBoxShadowOpacity(opacity)
  }, [])
}
