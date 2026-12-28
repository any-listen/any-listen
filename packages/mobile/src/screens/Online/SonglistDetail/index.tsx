import { useRoute, type RouteProp } from '@react-navigation/native'
import { useCallback, useMemo, useState } from 'react'

import type { ListInfo } from '@/components/common/MusicList'
import { useI18n } from '@/i18n'
import type { ONLINE_SONGLIST_DETAIL_SCREEN, RootStackParamList } from '@/navigation/screenNames'
import { useOnlineSourceList } from '@/viewModules/resource/online/reactive'
import { detail, saveSonglist, saveSonglistAsGeneral } from '@/viewModules/resource/songlist/detail/actions'

import OnlineDetailContent from '../components/DetailContent'
import { useOnlineQuery } from '../hooks/useOnlineQuery'

const DETAIL_LIMIT = 10000
const EMPTY_LIST: AnyListen.Music.MusicInfoOnline[] = []

type SonglistDetailRoute = RouteProp<RootStackParamList, typeof ONLINE_SONGLIST_DETAIL_SCREEN>

const SonglistDetailScreen = () => {
  const t = useI18n()
  const route = useRoute<SonglistDetailRoute>()
  const { id, sid } = route.params
  const [requestPage, setRequestPage] = useState(1)
  const sources = useOnlineSourceList('songlist')
  const source = useMemo(() => sources.find((item) => item.sId === sid), [sid, sources])

  const requestKey = source
    ? JSON.stringify({
        kind: 'songlistDetail',
        extId: source.extensionId,
        source: source.id,
        id,
        page: requestPage,
        limit: DETAIL_LIMIT,
      })
    : null
  const load = useCallback(async (): Promise<AnyListen.IPCResource.SonglistDetailResult> => {
    if (!source) {
      return {
        list: [],
        total: 0,
        limit: DETAIL_LIMIT,
        page: requestPage,
        info: { name: '' },
      }
    }
    return detail(source.extensionId, source.id, id, requestPage, DETAIL_LIMIT).promise
  }, [id, requestPage, source])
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
      pic: info?.img,
      desc: info?.desc,
      count: total,
      saveable: true,
      type: 'online',
      listMeta: {
        extensionId: source.extensionId,
        source: source.id,
      },
    }
  }, [id, info, source, total])

  const saveParams = useMemo(
    () =>
      source
        ? {
            id,
            name: info?.name ?? id,
            pic: info?.img,
            desc: info?.desc,
            extensionId: source.extensionId,
            source: source.id,
          }
        : null,
    [id, info, source]
  )

  const handleSave = useCallback(async () => {
    if (saveParams) await saveSonglist(saveParams)
  }, [saveParams])

  const handleSaveAsGeneral = useCallback(async () => {
    if (saveParams) await saveSonglistAsGeneral(saveParams)
  }, [saveParams])

  const handlePageChange = useCallback((page: number) => {
    setRequestPage(page)
  }, [])

  return (
    <OnlineDetailContent
      title={info?.name || t('online__type_songlist')}
      list={list}
      listInfo={listInfo}
      sourceType="songlist"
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

SonglistDetailScreen.displayName = 'OnlineSonglistDetailScreen'

export default SonglistDetailScreen
