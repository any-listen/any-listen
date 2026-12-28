import { memo, useCallback, useMemo, useState } from 'react'
import { FlatList, View, type ListRenderItem } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'
import { useFloatingPadding } from '@/components/common/PageContent'
import { useI18n } from '@/i18n'
import { PADDING_HORIZONTAL } from '@/shared/constants'
import { useDefaultLists, useUserList, useUserListInited } from '@/viewModules/musicLibrary/reactive'
import { setLibrarySelectedListId } from '@/viewModules/page/store/commit'

import MyListItem from './ListItem'
import MyListMenu from './Menu'

const keyExtractor = (item: AnyListen.List.MyListInfo) => item.id

const Tip = memo(({ text }: { text: string }) => {
  const styles = useStyles()
  return (
    <View style={styles.tip}>
      <Text size={13} colorKey="--color-font-label">
        {text}
      </Text>
    </View>
  )
})

Tip.displayName = 'MyListTip'

export interface MyListProps {
  onSelect?: () => void
}

const LIST_BOTTOM_EXTRA = 6
const LIST_HEADER_VERTICAL_PADDING = 6

const ListHeader = memo(({ paddingTop }: { paddingTop: number }) => {
  const styles = useStyles()
  const t = useI18n()
  return (
    <View style={[styles.header, { paddingTop: paddingTop + LIST_HEADER_VERTICAL_PADDING }]}>
      <Text size={12} colorKey="--color-primary-light-300" style={styles.title}>
        {t('my_list')}
      </Text>
    </View>
  )
})

ListHeader.displayName = 'MyListHeader'

const ListFooter = memo(({ paddingBottom }: { paddingBottom: number }) => (
  <View style={{ height: paddingBottom + LIST_BOTTOM_EXTRA }} />
))

ListFooter.displayName = 'MyListFooter'

const MyList = memo(({ onSelect }: MyListProps) => {
  const styles = useStyles()
  const t = useI18n()
  const floatingPadding = useFloatingPadding()
  const defaultLists = useDefaultLists()
  const userLists = useUserList(null)
  const userListInited = useUserListInited()

  const lists = useMemo<AnyListen.List.MyListInfo[]>(() => [...defaultLists, ...userLists], [defaultLists, userLists])
  const [menuVisible, setMenuVisible] = useState(false)
  const [menuListInfo, setMenuListInfo] = useState<AnyListen.List.MyListInfo | null>(null)

  const listHeader = useMemo(() => <ListHeader paddingTop={floatingPadding.paddingTop} />, [floatingPadding.paddingTop])
  const listFooter = useMemo(() => <ListFooter paddingBottom={floatingPadding.paddingBottom} />, [floatingPadding.paddingBottom])

  const handleSelect = useCallback(
    (listInfo: AnyListen.List.MyListInfo) => {
      setLibrarySelectedListId(listInfo.id)
      onSelect?.()
    },
    [onSelect]
  )

  const handleMore = useCallback((listInfo: AnyListen.List.MyListInfo) => {
    setMenuListInfo(listInfo)
    setMenuVisible(true)
  }, [])

  const renderItem = useCallback<ListRenderItem<AnyListen.List.MyListInfo>>(
    ({ item }) => <MyListItem listInfo={item} moreLabel={t('btn_more')} onPress={handleSelect} onMore={handleMore} />,
    [handleSelect, handleMore, t]
  )

  return (
    <View style={styles.root}>
      {userListInited ? (
        <FlatList
          data={lists}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          ListFooterComponent={listFooter}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          bounces={false}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
        />
      ) : (
        <>
          {listHeader}
          <Tip text={t('list_loading')} />
        </>
      )}
      <MyListMenu visible={menuVisible} listInfo={menuListInfo} onVisibleChange={setMenuVisible} />
    </View>
  )
})

MyList.displayName = 'MyList'

export default MyList

const useStyles = createStyleHook({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: PADDING_HORIZONTAL,
    paddingBottom: LIST_HEADER_VERTICAL_PADDING,
  },
  title: {
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: 6,
  },
  tip: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: PADDING_HORIZONTAL,
  },
})
