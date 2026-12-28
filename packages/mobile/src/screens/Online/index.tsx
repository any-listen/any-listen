import { useCallback, useMemo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import PageContent, { useFloatingPadding } from '@/components/common/PageContent'
import Empty from '@/components/material/Empty'
import { useI18n } from '@/i18n'
import { useOnlineViewType, useOnlineViewTypes } from '@/viewModules/resource/online/reactive'
import type { OnlineViewType } from '@/viewModules/resource/online/shared'
import { selectOnlineViewType } from '@/viewModules/resource/online/store/action'

import OnlineHeader, { type OnlineTabItem } from './components/Header'
import SearchTypeTabs from './components/SearchTypeTabs'
import SearchView from './Search'
import { ONLINE_VIEW_ICONS } from './shared'
import SonglistView from './Songlist'
import { SonglistFiltersProvider } from './Songlist/context'
import SonglistHeaderRight from './Songlist/HeaderRight'
import TopSongsView from './TopSongs'

export default function OnlineScreen() {
  const styles = useStyles()
  const t = useI18n()
  const floatingPadding = useFloatingPadding()
  const availableTypes = useOnlineViewTypes()
  const explicitViewType = useOnlineViewType()
  const activeView = useMemo<OnlineViewType | undefined>(() => {
    if (explicitViewType && availableTypes.includes(explicitViewType)) return explicitViewType
    return availableTypes[0]
  }, [availableTypes, explicitViewType])

  const tabs = useMemo<OnlineTabItem[]>(
    () =>
      availableTypes.map((type) => ({
        id: type,
        icon: ONLINE_VIEW_ICONS[type],
        label: t(`online__type_${type}`),
      })),
    [availableTypes, t]
  )

  const handleViewChange = useCallback((item: OnlineTabItem) => {
    selectOnlineViewType(item.id)
  }, [])

  const headerRight = useMemo(() => {
    if (activeView === 'search') return <SearchTypeTabs />
    if (activeView === 'songlist') return <SonglistHeaderRight />
    return undefined
  }, [activeView])

  return (
    <PageContent>
      <SonglistFiltersProvider enabled={activeView === 'songlist'}>
        <View style={styles.root}>
          {activeView ? (
            <>
              <View style={styles.body}>
                {activeView === 'search' ? <SearchView /> : null}
                {activeView === 'songlist' ? <SonglistView /> : null}
                {activeView === 'topSongs' ? <TopSongsView /> : null}
                {activeView === 'album' || activeView === 'singer' ? (
                  <View style={styles.emptyWrap}>
                    <Empty />
                  </View>
                ) : null}
              </View>
              <OnlineHeader
                list={tabs}
                value={activeView}
                topOffset={floatingPadding.paddingTop}
                right={headerRight}
                onChange={handleViewChange}
              />
            </>
          ) : (
            <View style={styles.emptyWrap}>
              <Empty />
            </View>
          )}
        </View>
      </SonglistFiltersProvider>
    </PageContent>
  )
}

const useStyles = createStyleHook({
  root: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
