import { useRoute, type RouteProp } from '@react-navigation/native'
import { useCallback, useMemo, useState } from 'react'

import type { ListInfo } from '@/components/common/MusicList'
import { useI18n } from '@/i18n'
import type { ONLINE_TOPSONGS_DETAIL_SCREEN, RootStackParamList } from '@/navigation/screenNames'
import { useOnlineSourceList } from '@/viewModules/resource/online/reactive'
import { detail, saveTopSongs, saveTopSongsAsGeneral } from '@/viewModules/resource/topSongs/detail/actions'

import OnlineDetailContent from '../components/DetailContent'
import { useOnlineQuery } from '../hooks/useOnlineQuery'

const DETAIL_LIMIT = 1000
const EMPTY_LIST: AnyListen.Music.MusicInfoOnline[] = []

type TopSongsDetailRoute = RouteProp<RootStackParamList, typeof ONLINE_TOPSONGS_DETAIL_SCREEN>

const TopSongsDetailScreen = () => {
  const t = useI18n()
  const route = useRoute<TopSongsDetailRoute>()
  const { id, sid, date = '' } = route.params
  const [requestPage, setRequestPage] = useState(1)
  const sources = useOnlineSourceList('topSongs')
  const source = useMemo(() => sources.find((item) => item.sId === sid), [sid, sources])

  const requestKey = source
    ? JSON.stringify({
        kind: 'topSongsDetail',
        extId: source.extensionId,
        source: source.id,
        id,
        date,
        page: requestPage,
        limit: DETAIL_LIMIT,
      })
    : null
  const load = useCallback(async (): Promise<AnyListen.IPCResource.TopSongsDetailResult> => {
    if (!source) {
      return {
        list: [],
        total: 0,
        limit: DETAIL_LIMIT,
        page: requestPage,
        info: { name: '' },
      }
    }
    return detail(source.extensionId, source.id, id, date, requestPage, DETAIL_LIMIT).promise
  }, [date, id, requestPage, source])
  const { data, loading, error, reload } = useOnlineQuery(requestKey, load, true)

  const list = data?.list ?? EMPTY_LIST
  const total = data?.total ?? 0
  const info = data?.info ?? null
  const responseLimit = data?.limit ?? DETAIL_LIMIT

  const listInfo = useMemo<ListInfo | null>(() => {
    if (!source) return null
    return {
      id,
      name: info?.name ?? id,
      pic: info?.pic,
      desc: info?.desc,
      count: total,
      createTime: info?.date,
      saveable: true,
      type: 'online',
      listMeta: {
        extensionId: source.extensionId,
        source: source.id,
        date,
      },
    }
  }, [date, id, info, source, total])

  const saveParams = useMemo(
    () =>
      source
        ? {
            id,
            date,
            name: info?.name ?? id,
            pic: info?.pic,
            desc: info?.desc,
            extensionId: source.extensionId,
            source: source.id,
          }
        : null,
    [date, id, info, source]
  )

  const handleSave = useCallback(async () => {
    if (saveParams) await saveTopSongs(saveParams)
  }, [saveParams])

  const handleSaveAsGeneral = useCallback(async () => {
    if (saveParams) await saveTopSongsAsGeneral(saveParams)
  }, [saveParams])

  const handlePageChange = useCallback((page: number) => {
    setRequestPage(page)
  }, [])

  return (
    <OnlineDetailContent
      title={info?.name || t('online__type_topSongs')}
      list={list}
      listInfo={listInfo}
      sourceType="topSongs"
      loading={loading}
      error={error}
      total={total}
      limit={responseLimit}
      page={requestPage}
      onPageChange={handlePageChange}
      onReload={reload}
      onSave={handleSave}
      onSaveAsGeneral={handleSaveAsGeneral}
    />
  )
}

TopSongsDetailScreen.displayName = 'OnlineTopSongsDetailScreen'

export default TopSongsDetailScreen
