import { memo, useCallback, useMemo } from 'react'
import { ScrollView } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Tab from '@/components/base/Tab'
import { useI18n } from '@/i18n'
import type { OnlineSearchType } from '@/viewModules/resource/online/shared'
import { selectOnlineSearchType } from '@/viewModules/resource/online/store/action'

import { useOnlineActiveSearchType } from '../hooks/useOnlineActiveSearchType'

interface SearchTypeTabItem {
  id: OnlineSearchType
  label: string
}

const SearchTypeTabs = memo(() => {
  const styles = useStyles()
  const t = useI18n()
  const { types, activeType } = useOnlineActiveSearchType()

  const tabs = useMemo<SearchTypeTabItem[]>(
    () => types.map((type) => ({ id: type, label: t(`online__search_type_${type}`) })),
    [t, types]
  )

  const handleChange = useCallback((item: SearchTypeTabItem) => {
    selectOnlineSearchType(item.id)
  }, [])

  if (!tabs.length) return null

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.content}>
      <Tab list={tabs} itemkey="id" itemlabel="label" value={activeType} min onChange={handleChange} />
    </ScrollView>
  )
})

SearchTypeTabs.displayName = 'OnlineSearchTypeTabs'

export default SearchTypeTabs

const useStyles = createStyleHook({
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  content: {
    alignItems: 'center',
  },
})
