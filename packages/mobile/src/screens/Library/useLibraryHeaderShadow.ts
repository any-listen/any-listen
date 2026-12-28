import { useCallback, useEffect, useRef } from 'react'

import { navigationEvent } from '@/navigation/event'
import { LIBRARY_SCREEN } from '@/navigation/screenNames'
import { setHeaderBoxShadowOpacity } from '@/viewModules/page/store/commit'
import { pageEvent } from '@/viewModules/page/store/event'

export const useLibraryHeaderShadow = () => {
  const boxShadowOpacityRef = useRef(1)

  useEffect(() => {
    const unsubscribeRouteFocus = navigationEvent.on('routeFocus', (route) => {
      if (route === LIBRARY_SCREEN) {
        requestAnimationFrame(() => {
          setHeaderBoxShadowOpacity(boxShadowOpacityRef.current)
        })
      }
    })
    const unsubscribeDrawerOpen = pageEvent.on('libraryMyListDrawerOpen', (open) => {
      // 抽屉打开期间固定显示标题栏阴影，关闭完成后恢复根据列表滚动计算的阴影
      setHeaderBoxShadowOpacity(open ? 1 : boxShadowOpacityRef.current)
    })
    return () => {
      unsubscribeRouteFocus()
      unsubscribeDrawerOpen()
      boxShadowOpacityRef.current = 1
      setHeaderBoxShadowOpacity(1)
    }
  }, [])

  return useCallback((percent: number) => {
    const opacity = (100 - percent) / 100
    boxShadowOpacityRef.current = opacity
    setHeaderBoxShadowOpacity(opacity)
  }, [])
}
