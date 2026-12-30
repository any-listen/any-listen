import { memo, useCallback, useMemo } from 'react'
import { FlatList, View, type ListRenderItem, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Loading from '@/components/base/Loading'
import Empty from '@/components/material/Empty'
import { PADDING_HORIZONTAL, PADDING_VERTICAL } from '@/shared/constants'
import { openOnlineSonglistItem, selectOnlinePage } from '@/viewModules/resource/online/store/action'

import { useOnlineContentInsets } from './Header'
import Pagination from './Pagination'
import SonglistListItem from './SonglistListItem'

const keyExtractor = (item: AnyListen.Resource.SongListItem) => item.id

interface SonglistListViewProps {
  list: readonly AnyListen.Resource.SongListItem[]
  sourceId: string
  loading: boolean
  error: boolean
  total: number
  page: number
  limit: number
  onReload: () => void
}

const SonglistListView = memo(({ list, sourceId, loading, error, total, page, limit, onReload }: SonglistListViewProps) => {
  const styles = useStyles()
  const contentInsets = useOnlineContentInsets()

  const contentStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.content, { paddingTop: contentInsets.top, paddingBottom: contentInsets.bottom + 12 }],
    [contentInsets.bottom, contentInsets.top, styles.content]
  )

  const renderItem = useCallback<ListRenderItem<AnyListen.Resource.SongListItem>>(
    ({ item }) => <SonglistListItem item={item} sourceId={sourceId} onPress={openOnlineSonglistItem} />,
    [sourceId]
  )

  const loaded = !loading && !error
  const empty = useMemo(() => (loaded ? <Empty style={styles.empty} /> : undefined), [loaded, styles.empty])

  const footer = useMemo(
    () => <Pagination count={total} limit={limit} page={page} onChange={selectOnlinePage} />,
    [limit, page, total]
  )

  return (
    <View style={styles.root}>
      <FlatList
        style={styles.list}
        contentContainerStyle={contentStyle}
        data={list}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListEmptyComponent={empty}
        ListFooterComponent={footer}
        showsVerticalScrollIndicator={false}
        initialNumToRender={12}
        windowSize={7}
      />
      <Loading loading={loading} error={error} onreload={onReload} />
    </View>
  )
})

SonglistListView.displayName = 'OnlineSonglistListView'

export default SonglistListView

const useStyles = createStyleHook({
  root: {
    flex: 1,
    marginHorizontal: PADDING_HORIZONTAL,
  },
  list: {
    flex: 1,
  },
  content: {
    paddingBottom: PADDING_VERTICAL,
  },
  empty: {
    paddingVertical: 40,
  },
})
