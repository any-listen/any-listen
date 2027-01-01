import { useCallback, useEffect, useMemo, useRef } from 'react'

import { appEvent } from '@/app'
import { useReady } from '@/app/hooks'
import { showMyListGuide } from '@/components/apis/noviceGuide'
import Drawer, { type DrawerHandle } from '@/components/base/Drawer'
import PageContent from '@/components/common/PageContent'
import { navigationEvent } from '@/navigation/event'
import { LIBRARY_SCREEN } from '@/navigation/screenNames'
import { navigationState } from '@/navigation/state'
import { setLibraryMyListDrawerOpen } from '@/viewModules/page/store/commit'
import { useSettingValue } from '@/viewModules/setting/reactive'

import LibraryBackHandler from './LibraryBackHandler'
import LibraryList from './LibraryList'
import MyList from './MyList'

export default function LibraryScreen() {
  const ready = useReady()
  const drawerSide = useSettingValue('list.drawerSide')
  const drawerRef = useRef<DrawerHandle>(null)

  const handleCloseDrawer = useCallback(() => {
    drawerRef.current?.close()
  }, [])

  const handleDrawerOpenStart = useCallback(() => {
    setLibraryMyListDrawerOpen(true)
  }, [])

  const handleDrawerCloseEnd = useCallback(() => {
    setLibraryMyListDrawerOpen(false)
  }, [])

  useEffect(() => {
    if (!ready) return
    appEvent.view_ready()
  }, [ready])

  useEffect(() => {
    return navigationEvent.on('routeFocus', (route) => {
      if (route !== LIBRARY_SCREEN) handleCloseDrawer()
    })
  }, [handleCloseDrawer])

  useEffect(() => {
    if (!ready) return
    const tryShowGuide = () => {
      const route = navigationState.currentRoute
      if (route != null && route !== LIBRARY_SCREEN) return
      void showMyListGuide()
    }
    tryShowGuide()
    return navigationEvent.on('routeFocus', (route) => {
      if (route === LIBRARY_SCREEN) tryShowGuide()
    })
  }, [ready])

  useEffect(() => {
    return () => {
      setLibraryMyListDrawerOpen(false)
    }
  }, [])

  const drawerContent = useMemo(() => <MyList onSelect={handleCloseDrawer} />, [handleCloseDrawer])
  const pageContent = useMemo(
    () => (
      <PageContent>
        <LibraryList />
      </PageContent>
    ),
    []
  )

  return (
    <>
      <LibraryBackHandler />
      <Drawer
        ref={drawerRef}
        side={drawerSide}
        triggerThreshold={60}
        drawerContent={drawerContent}
        onOpenStart={handleDrawerOpenStart}
        onCloseEnd={handleDrawerCloseEnd}
      >
        {pageContent}
      </Drawer>
    </>
  )
}
