import { useCallback, useEffect, useMemo } from 'react'

import type { SelectionOption } from '@/components/base/Selection'
import { useI18n } from '@/i18n'
import { extI18n } from '@/viewModules/extension/i18n'
import { useExtensionI18nVersion } from '@/viewModules/extension/reactive'
import { useOnlineSonglistSort, useOnlineSonglistTag, useOnlineSourceList } from '@/viewModules/resource/online/reactive'
import type { OnlineSource } from '@/viewModules/resource/online/shared'
import { selectOnlineSonglistSort, selectOnlineSonglistTag } from '@/viewModules/resource/online/store/action'
import { getData as getSorts } from '@/viewModules/resource/songlist/sorts/actions'
import { getData as getTags } from '@/viewModules/resource/songlist/tag/actions'

import { useActiveOnlineSource } from '../../hooks/useActiveOnlineSource'
import { useOnlineQuery } from '../../hooks/useOnlineQuery'

const EMPTY_TAGS: AnyListen.Resource.TagItem[] = []
const EMPTY_TAG_GROUPS: SonglistTagGroup[] = []

export interface SonglistTagGroup {
  name: string
  tags: Array<SelectionOption<string>>
}

export interface SonglistFiltersState {
  sources: OnlineSource[]
  activeSource?: OnlineSource
  activeTag: string
  activeSort: string
  sortsSettled: boolean
  tagGroups: SonglistTagGroup[]
  sortOptions: Array<SelectionOption<string>>
}

export const useSonglistFilters = (enabled: boolean): SonglistFiltersState => {
  const t = useI18n()
  const i18nVersion = useExtensionI18nVersion()
  const sources = useOnlineSourceList('songlist')
  const songlistTag = useOnlineSonglistTag()
  const songlistSort = useOnlineSonglistSort()
  const activeSource = useActiveOnlineSource(sources, enabled)

  const tagsKey =
    enabled && activeSource
      ? JSON.stringify({ kind: 'songlistTags', extId: activeSource.extensionId, source: activeSource.id })
      : null
  const loadTags = useCallback(
    async () => (activeSource ? getTags(activeSource.extensionId, activeSource.id) : { tags: [], hotTags: [] }),
    [activeSource]
  )
  const tagsQuery = useOnlineQuery(tagsKey, loadTags)
  const tagItems = useMemo(() => {
    const data = tagsQuery.data
    if (!data) return EMPTY_TAGS
    return [...data.hotTags, ...data.tags.flatMap((group) => group.list)]
  }, [tagsQuery.data])

  const sortsKey =
    enabled && activeSource
      ? JSON.stringify({ kind: 'songlistSorts', extId: activeSource.extensionId, source: activeSource.id })
      : null
  const loadSorts = useCallback(
    async () => (activeSource ? getSorts(activeSource.extensionId, activeSource.id) : []),
    [activeSource]
  )
  const sortsQuery = useOnlineQuery(sortsKey, loadSorts)
  const sortItems = sortsQuery.data ?? EMPTY_TAGS
  const sortsSettled = enabled && !!activeSource && !sortsQuery.loading

  const activeSort = sortItems.some((item) => item.id === songlistSort) ? songlistSort : (sortItems[0]?.id ?? '')
  const activeTag = songlistTag === '' || tagItems.some((item) => item.id === songlistTag) ? songlistTag : (tagItems[0]?.id ?? '')

  useEffect(() => {
    if (!enabled || !sortItems.length) return
    if (songlistSort && activeSort === songlistSort) return
    if (activeSort) selectOnlineSonglistSort(activeSort)
  }, [activeSort, enabled, songlistSort, sortItems])

  useEffect(() => {
    if (!enabled || !tagItems.length) return
    if (!songlistTag) return
    if (tagItems.some((item) => item.id === songlistTag)) return
    if (tagItems[0]) selectOnlineSonglistTag(tagItems[0].id)
  }, [enabled, songlistTag, tagItems])

  const tagGroups = useMemo<SonglistTagGroup[]>(() => {
    const data = tagsQuery.data
    if (!activeSource || !data) return EMPTY_TAG_GROUPS
    const extId = activeSource.extensionId
    const mapTags = (items: readonly AnyListen.Resource.CommonItem[]): Array<SelectionOption<string>> =>
      items.map((item) => ({
        value: item.id,
        label: extI18n.t(extId, item.name),
      }))
    const groups: SonglistTagGroup[] = []
    if (data.hotTags.length) {
      groups.push({ name: t('online.songlist.tags.hot'), tags: mapTags(data.hotTags) })
    }
    for (const group of data.tags) {
      if (!group.list.length) continue
      groups.push({ name: extI18n.t(extId, group.name), tags: mapTags(group.list) })
    }
    return groups
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 扩展文案更新后需要重建标签分组
  }, [activeSource, i18nVersion, t, tagsQuery.data])

  const sortOptions = useMemo<Array<SelectionOption<string>>>(() => {
    if (!activeSource) return []
    return sortItems.map((item) => ({
      value: item.id,
      label: extI18n.t(activeSource.extensionId, item.name),
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 扩展文案更新后需要重建排序选项
  }, [activeSource, i18nVersion, sortItems])

  return useMemo(
    () => ({
      sources,
      activeSource,
      activeTag,
      activeSort,
      sortsSettled,
      tagGroups,
      sortOptions,
    }),
    [activeSort, activeSource, activeTag, sortOptions, sortsSettled, sources, tagGroups]
  )
}
