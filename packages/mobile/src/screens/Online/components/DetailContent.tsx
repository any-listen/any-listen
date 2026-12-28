import { useMemo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import MusicList, { type ListInfo } from '@/components/common/MusicList'
import PageContent, { useFloatingPadding } from '@/components/common/PageContent'
import Empty from '@/components/material/Empty'

import DetailHeader from './DetailHeader'
import Pagination from './Pagination'

type OnlineDetailSourceType = 'songlist' | 'topSongs'

interface OnlineDetailContentProps {
  title: string
  list: AnyListen.Music.MusicInfoOnline[]
  listInfo: ListInfo | null
  sourceType: OnlineDetailSourceType
  loading: boolean
  error: boolean
  total: number
  limit: number
  page: number
  onPageChange: (page: number) => void
  onReload: () => void
  onSave: () => Promise<void>
  onSaveAsGeneral: () => Promise<void>
}

const OnlineDetailContent = ({
  title,
  list,
  listInfo,
  sourceType,
  loading,
  error,
  total,
  limit,
  page,
  onPageChange,
  onReload,
  onSave,
  onSaveAsGeneral,
}: OnlineDetailContentProps) => {
  const styles = useStyles()
  const floatingPadding = useFloatingPadding()

  const footer = useMemo(
    () => <Pagination count={total} limit={limit} page={page} onChange={onPageChange} />,
    [limit, onPageChange, page, total]
  )

  return (
    <PageContent>
      <View style={styles.root}>
        <DetailHeader title={title} />
        {listInfo ? (
          <View style={styles.listWrap}>
            <MusicList
              list={list}
              listinfo={listInfo}
              loading={loading}
              error={error}
              source={sourceType}
              floatingPaddingTop={0}
              floatingPaddingBottom={floatingPadding.paddingBottom}
              onreload={onReload}
              onsave={onSave}
              onsaveasgeneral={onSaveAsGeneral}
              footer={footer}
            />
          </View>
        ) : (
          <View style={styles.emptyWrap}>
            <Empty />
          </View>
        )}
      </View>
    </PageContent>
  )
}

OnlineDetailContent.displayName = 'OnlineDetailContent'

export default OnlineDetailContent

const useStyles = createStyleHook({
  root: {
    flex: 1,
  },
  listWrap: {
    flex: 1,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
