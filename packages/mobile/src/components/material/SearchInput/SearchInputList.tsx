import { memo, useCallback, useMemo } from 'react'
import { FlatList, TouchableOpacity, View, type ListRenderItemInfo, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'

const LIST_INITIAL_RENDER_COUNT = 12

export interface SearchInputListItem {
  id: string
  title: string
  label?: string
  desc?: string
}

export interface SearchInputListProps {
  list: SearchInputListItem[]
  /** 列表最大高度（由搜索框根据键盘位置计算） */
  maxHeight: number
  /** (index, id) */
  onSelect: (index: number, id: string) => void
}

interface SearchInputItemProps {
  item: SearchInputListItem
  index: number
  onSelect: (index: number, id: string) => void
}

const SearchInputItem = memo(({ item, index, onSelect }: SearchInputItemProps) => {
  const styles = useStyle()
  const handlePress = useCallback(() => {
    onSelect(index, item.id)
  }, [onSelect, index, item.id])

  return (
    <TouchableOpacity style={styles.listItem} activeOpacity={0.6} onPress={handlePress} accessibilityRole="button">
      {item.label ? (
        <View style={styles.listItemLabelTitle}>
          <Text size={13} numberOfLines={1} style={styles.listItemTitle}>
            {item.title}
          </Text>
          <Text size={12} colorKey="--color-600" numberOfLines={1} style={styles.listItemLabel}>
            {item.label}
          </Text>
        </View>
      ) : (
        <Text size={13} numberOfLines={1} style={styles.listItemTitle}>
          {item.title}
        </Text>
      )}
      {item.desc ? (
        <Text size={12} colorKey="--color-600" numberOfLines={2} style={styles.listItemDesc}>
          {item.desc}
        </Text>
      ) : null}
    </TouchableOpacity>
  )
})

SearchInputItem.displayName = 'SearchInputItem'

const keyExtractor = (item: SearchInputListItem, index: number) => `${index}_${item.id}`

const SearchInputList = memo(({ list, maxHeight, onSelect }: SearchInputListProps) => {
  const styles = useStyle()

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<SearchInputListItem>) => (
      <SearchInputItem item={item} index={index} onSelect={onSelect} />
    ),
    [onSelect]
  )

  const listStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.listContent, { maxHeight }], [styles, maxHeight])

  return (
    <FlatList
      style={listStyle}
      data={list}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={LIST_INITIAL_RENDER_COUNT}
      nestedScrollEnabled
    />
  )
})

SearchInputList.displayName = 'SearchInputList'

export default SearchInputList

const useStyle = createStyleHook({
  listContent: {
    overflow: 'hidden',
  },
  listItem: {
    maxWidth: '100%',
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  listItemLabelTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: '100%',
  },
  listItemTitle: {
    flexShrink: 1,
  },
  listItemLabel: {
    flexShrink: 1,
    marginLeft: 10,
  },
  listItemDesc: {
    marginTop: 2,
  },
})
