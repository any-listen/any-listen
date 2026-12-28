import { memo, useCallback } from 'react'
import { TouchableOpacity, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import MusicIcon from '@/assets/svgs/music.svg'
import Icon from '@/components/base/Icon'
import Image from '@/components/base/Image'
import Text from '@/components/base/Text'
import { BORDER_RADIUS, LIST_PIC_ICON } from '@/shared/constants'
import { useListCover } from '@/viewModules/musicLibrary/reactive'

export interface MusicAddModalListItemProps {
  listInfo: AnyListen.List.MyListInfo
  disabled?: boolean
  onSelect: (listId: string) => void
}

const MusicAddModalListItem = memo(({ listInfo, disabled = false, onSelect }: MusicAddModalListItemProps) => {
  const styles = useStyles()
  const cover = useListCover(listInfo)
  const picIcon = LIST_PIC_ICON[listInfo.id]

  const handlePress = useCallback(() => {
    if (disabled) return
    onSelect(listInfo.id)
  }, [disabled, listInfo.id, onSelect])

  return (
    <TouchableOpacity
      activeOpacity={0.5}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[styles.container, disabled ? styles.disabled : null]}
      onPress={handlePress}
    >
      <View style={styles.pic}>
        <Image src={cover} icon={picIcon} />
      </View>
      <View style={styles.info}>
        <Text size={14} numberOfLines={1}>
          {listInfo.name}
        </Text>
        <View style={styles.meta}>
          <Icon icon={MusicIcon} size={12} colorKey="--color-font-label" />
          <Text size={12} colorKey="--color-font-label" numberOfLines={1}>
            {listInfo.meta.songCount}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  )
})

MusicAddModalListItem.displayName = 'MusicAddModalListItem'

export default MusicAddModalListItem

const useStyles = createStyleHook({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: BORDER_RADIUS,
  },
  disabled: {
    opacity: 0.5,
  },
  pic: {
    width: 42,
    height: 42,
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
})
