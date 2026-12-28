import { memo, useCallback, useEffect, useRef } from 'react'
import { TouchableOpacity, View, type GestureResponderEvent } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import MenuIcon from '@/assets/svgs/menu_vertical.svg'
import MusicIcon from '@/assets/svgs/music.svg'
import Icon from '@/components/base/Icon'
import Image from '@/components/base/Image'
import Text from '@/components/base/Text'
import { BORDER_RADIUS, LIST_PIC_ICON } from '@/shared/constants'
import { useFetchingListStatus, useListCover } from '@/viewModules/musicLibrary/reactive'
import { refreshListCover } from '@/viewModules/musicLibrary/store/actions'
import { useLibraryIsListSelected } from '@/viewModules/page/reactive'
import { useColors } from '@/viewModules/theme/reactive'

const ActiveBackground = memo(() => {
  const styles = useStyles()
  const colors = useColors()
  return (
    <View style={[styles.activeBackground, { backgroundColor: colors['--color-primary-background'] }]} pointerEvents="none" />
  )
})

ActiveBackground.displayName = 'MyListActiveBackground'

export interface MyListItemProps {
  listInfo: AnyListen.List.MyListInfo
  moreLabel: string
  onPress: (listInfo: AnyListen.List.MyListInfo) => void
  onMore?: (listInfo: AnyListen.List.MyListInfo) => void
}

const MyListItem = memo(({ listInfo, moreLabel, onPress, onMore }: MyListItemProps) => {
  const retryedLoadPic = useRef(false)
  const styles = useStyles()
  const cover = useListCover(listInfo)
  const fetching = useFetchingListStatus(listInfo.id)
  const active = useLibraryIsListSelected(listInfo.id)
  const picIcon = LIST_PIC_ICON[listInfo.id]

  const handlePress = useCallback(() => {
    onPress(listInfo)
  }, [onPress, listInfo])

  const handleMorePress = useCallback(
    (event: GestureResponderEvent) => {
      event.stopPropagation()
      onMore?.(listInfo)
    },
    [onMore, listInfo]
  )

  const handleCoverError = useCallback(() => {
    if (retryedLoadPic.current) return
    retryedLoadPic.current = true
    refreshListCover(listInfo.id)
  }, [listInfo.id])

  useEffect(() => {
    retryedLoadPic.current = false
  }, [listInfo])

  return (
    <TouchableOpacity
      style={[styles.container, fetching ? styles.fetching : null]}
      activeOpacity={0.6}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={listInfo.name}
    >
      {active ? <ActiveBackground /> : null}
      <View style={styles.pic}>
        <Image src={cover} icon={picIcon} onError={handleCoverError} />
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
      {onMore ? (
        <TouchableOpacity
          activeOpacity={0.5}
          style={styles.moreBtn}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={moreLabel}
          onPress={handleMorePress}
        >
          <Icon icon={MenuIcon} size={20} colorKey="--color-300" />
        </TouchableOpacity>
      ) : null}
    </TouchableOpacity>
  )
})

MyListItem.displayName = 'MyListItem'

export default MyListItem

const useStyles = createStyleHook({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 6,
    borderRadius: BORDER_RADIUS,
  },
  activeBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: BORDER_RADIUS,
  },
  fetching: {
    opacity: 0.5,
  },
  pic: {
    width: 34,
    height: 34,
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
  moreBtn: {
    width: 30,
    height: 34,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
