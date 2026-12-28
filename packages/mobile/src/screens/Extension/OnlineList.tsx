import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { FlatList, type ListRenderItem, type StyleProp, type ViewStyle } from 'react-native'

import Empty from '@/components/material/Empty'
import { useI18n } from '@/i18n'
import { PADDING_HORIZONTAL } from '@/shared/constants'
import { createStyle } from '@/shared/tools'
import { useOnlineExtensionList } from '@/viewModules/extension/reactive'
import { getOnlineExtensionList } from '@/viewModules/extension/store/actions'

import ExtensionActionMenu from './ActionMenu'
import { useItemStyles } from './itemStyles'
import OnlineItem from './OnlineItem'

export interface OnlineListProps {
  topPadding: number
  bottomPadding: number
}

const keyExtractor = (item: AnyListen.IPCExtension.OnlineListItem) => item.id

const OnlineList = memo(({ topPadding, bottomPadding }: OnlineListProps) => {
  const t = useI18n()
  const list = useOnlineExtensionList()
  const itemStyles = useItemStyles()
  const [loading, setLoading] = useState(true)
  const [menuExt, setMenuExt] = useState<AnyListen.IPCExtension.OnlineListItem | null>(null)
  const [menuVisible, setMenuVisible] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    void getOnlineExtensionList()
      .catch((error: unknown) => {
        console.error(error)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleMore = useCallback((ext: AnyListen.IPCExtension.OnlineListItem) => {
    setMenuExt(ext)
    setMenuVisible(true)
  }, [])

  const renderItem = useCallback<ListRenderItem<AnyListen.IPCExtension.OnlineListItem>>(
    ({ item }) => <OnlineItem ext={item} onMore={handleMore} />,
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

  if (!list.length) return <Empty label={loading ? t('loading') : undefined} />

  return (
    <>
      <FlatList
        style={styles.list}
        contentContainerStyle={contentStyle}
        data={list}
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

OnlineList.displayName = 'ExtensionOnlineList'

export default OnlineList

const styles = createStyle({
  list: {
    flex: 1,
  },
})
