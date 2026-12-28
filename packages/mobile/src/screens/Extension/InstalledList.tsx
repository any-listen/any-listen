import { memo, useCallback, useMemo, useState } from 'react'
import { FlatList, type ListRenderItem, type StyleProp, type ViewStyle } from 'react-native'

import Empty from '@/components/material/Empty'
import { PADDING_HORIZONTAL } from '@/shared/constants'
import { createStyle } from '@/shared/tools'
import { useExtensionList } from '@/viewModules/extension/reactive'

import ExtensionActionMenu from './ActionMenu'
import InstalledItem from './InstalledItem'
import { useItemStyles } from './itemStyles'
import type { InstalledViewType } from './shared'

export interface InstalledListProps {
  type: InstalledViewType
  topPadding: number
  bottomPadding: number
}

const keyExtractor = (item: AnyListen.Extension.Extension) => item.id

const InstalledList = memo(({ type, topPadding, bottomPadding }: InstalledListProps) => {
  const list = useExtensionList()
  const itemStyles = useItemStyles()
  const [menuExt, setMenuExt] = useState<AnyListen.Extension.Extension | null>(null)
  const [menuVisible, setMenuVisible] = useState(false)

  const data = useMemo(() => {
    if (type === 'installed') return list
    if (type === 'enabled') return list.filter((ext) => ext.enabled)
    return list.filter((ext) => !ext.enabled)
  }, [list, type])

  const handleMore = useCallback((ext: AnyListen.Extension.Extension) => {
    setMenuExt(ext)
    setMenuVisible(true)
  }, [])

  const renderItem = useCallback<ListRenderItem<AnyListen.Extension.Extension>>(
    ({ item }) => <InstalledItem ext={item} onMore={handleMore} />,
    [handleMore]
  )

  const contentStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      {
        gap: itemStyles.card.gap,
        paddingHorizontal: PADDING_HORIZONTAL,
        paddingTop: topPadding,
        paddingBottom: bottomPadding + 12,
      },
    ],
    [bottomPadding, itemStyles.card.gap, topPadding]
  )

  if (!data.length) return <Empty />

  return (
    <>
      <FlatList
        style={styles.list}
        contentContainerStyle={contentStyle}
        data={data}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        windowSize={5}
      />
      {menuExt ? <ExtensionActionMenu ext={menuExt} visible={menuVisible} onVisibleChange={setMenuVisible} /> : null}
    </>
  )
})

InstalledList.displayName = 'ExtensionInstalledList'

export default InstalledList

const styles = createStyle({
  list: {
    flex: 1,
  },
})
