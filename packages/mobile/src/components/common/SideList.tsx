import { memo, useCallback, useMemo } from 'react'
import { FlatList, TouchableOpacity, View, type ListRenderItem, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import AngleRightIcon from '@/assets/svgs/angle-right-solid.svg'
import Icon from '@/components/base/Icon'
import Text from '@/components/base/Text'
import { useColors } from '@/viewModules/theme/reactive'

export interface SideListItem {
  id: string
  label: string
}

export interface SideListContentInsets {
  top: number
  bottom: number
}

interface SideListRowProps {
  id: string
  label: string
  active: boolean
  onPress: (id: string) => void
}

const SideListRow = memo(({ id, label, active, onPress }: SideListRowProps) => {
  const styles = useStyles()
  const colors = useColors()

  const handlePress = useCallback(() => {
    onPress(id)
  }, [id, onPress])

  return (
    <TouchableOpacity
      style={styles.item}
      activeOpacity={0.6}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      onPress={handlePress}
    >
      {active ? <Icon icon={AngleRightIcon} size={10} color={colors['--color-primary']} style={styles.itemIcon} /> : null}
      <Text size={13} color={active ? colors['--color-primary'] : undefined} numberOfLines={1} style={styles.itemLabel}>
        {label}
      </Text>
    </TouchableOpacity>
  )
})

SideListRow.displayName = 'SideListRow'

const keyExtractor = (item: SideListItem) => item.id

export interface SideListProps {
  data: readonly SideListItem[]
  activeId?: string
  contentInsets: SideListContentInsets
  style?: StyleProp<ViewStyle>
  onChange: (id: string) => void
}

function SideList({ data, activeId, contentInsets, style, onChange }: SideListProps) {
  const styles = useStyles()
  const colors = useColors()

  const listStyle = useMemo(
    () => [
      styles.list,
      {
        backgroundColor: colors['--color-primary-light-300-alpha-900'],
        marginTop: contentInsets.top,
        marginBottom: contentInsets.bottom + styles.list.marginBottom,
      },
      style,
    ],
    [colors, contentInsets.bottom, contentInsets.top, styles.list, style]
  )

  const renderItem = useCallback<ListRenderItem<SideListItem>>(
    ({ item }) => <SideListRow id={item.id} label={item.label} active={item.id === activeId} onPress={onChange} />,
    [activeId, onChange]
  )

  const itemHeight = styles.item.height
  const paddingVertical = styles.listContent.paddingVertical
  const getItemLayout = useCallback(
    (_data: ArrayLike<SideListItem> | null | undefined, index: number) => ({
      length: itemHeight,
      offset: paddingVertical + itemHeight * index,
      index,
    }),
    [itemHeight, paddingVertical]
  )

  return (
    <View style={listStyle}>
      <FlatList
        style={styles.flatList}
        contentContainerStyle={styles.listContent}
        data={data}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        showsVerticalScrollIndicator={false}
        initialNumToRender={16}
        windowSize={5}
      />
    </View>
  )
}

SideList.displayName = 'SideList'

export default memo(SideList)

const useStyles = createStyleHook({
  list: {
    flexGrow: 0,
    flexShrink: 0,
    width: '26%',
    minWidth: 88,
    maxWidth: 160,
    marginLeft: 8,
    marginBottom: 12,
    borderRadius: 4,
    overflow: 'hidden',
  },
  flatList: {
    flex: 1,
  },
  listContent: {
    paddingVertical: 2,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  itemIcon: {
    marginLeft: -5,
  },
  itemLabel: {
    flexShrink: 1,
  },
})
