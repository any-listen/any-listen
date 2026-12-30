import { memo, useCallback, useMemo } from 'react'
import { FlatList, View, type ListRenderItem, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Loading from '@/components/base/Loading'
import Empty from '@/components/material/Empty'
import { PADDING_HORIZONTAL } from '@/shared/constants'
import type { OnlineSource } from '@/viewModules/resource/online/shared'
import { openOnlineTopSongsItem } from '@/viewModules/resource/online/store/action'
import { getData } from '@/viewModules/resource/topSongs/list/actions'

import { useOnlineContentInsets } from '../components/Header'
import { useOnlineQuery } from '../hooks/useOnlineQuery'
import TopSongsListItem from './ListItem'

const EMPTY_LIST: AnyListen.Resource.TopSongsItem[] = []
const keyExtractor = (item: AnyListen.Resource.TopSongsItem) => item.id

interface TopSongsListProps {
  source: OnlineSource
}

const TopSongsList = memo(({ source }: TopSongsListProps) => {
  const styles = useStyles()
  const contentInsets = useOnlineContentInsets()
  const requestKey = JSON.stringify({ kind: 'topSongs', extId: source.extensionId, source: source.id })
  const load = useCallback(async () => getData(source.extensionId, source.id), [source.extensionId, source.id])
  const { data, loading, error, reload } = useOnlineQuery(requestKey, load, true)

  const list = data ?? EMPTY_LIST
  const loaded = !loading && !error

  const contentStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.content, { paddingTop: contentInsets.top, paddingBottom: contentInsets.bottom + 12 }],
    [contentInsets.bottom, contentInsets.top, styles.content]
  )

  const renderItem = useCallback<ListRenderItem<AnyListen.Resource.TopSongsItem>>(
    ({ item }) => <TopSongsListItem item={item} sourceId={source.sId} onPress={openOnlineTopSongsItem} />,
    [source.sId]
  )

  const empty = useMemo(() => (loaded ? <Empty style={styles.empty} /> : undefined), [loaded, styles.empty])

  return (
    <View style={styles.root}>
      <FlatList
        style={styles.list}
        contentContainerStyle={contentStyle}
        data={list}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        ListEmptyComponent={empty}
        showsVerticalScrollIndicator={false}
        initialNumToRender={12}
        windowSize={7}
      />
      <Loading loading={loading} error={error} onreload={reload} />
    </View>
  )
})

TopSongsList.displayName = 'OnlineTopSongsList'

export default TopSongsList

const useStyles = createStyleHook({
  root: {
    flex: 1,
    marginHorizontal: PADDING_HORIZONTAL,
  },
  list: {
    flex: 1,
  },
  content: {
    paddingBottom: 12,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  empty: {
    paddingVertical: 40,
  },
})
