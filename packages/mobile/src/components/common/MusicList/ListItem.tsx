import { buildSourceLabel } from '@any-listen/common/tools'
import { memo, useCallback, useMemo, type ComponentProps } from 'react'
import { Animated, TouchableOpacity, View, type GestureResponderEvent } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import MenuIcon from '@/assets/svgs/menu_vertical.svg'
import PlayIcon from '@/assets/svgs/play.svg'
import Badge, { type BadgeType } from '@/components/base/Badge'
import Icon from '@/components/base/Icon'
import Text from '@/components/base/Text'
import MusicPic from '@/components/common/MusicPic'
import { useI18n } from '@/i18n'
import { BORDER_RADIUS, PADDING_HORIZONTAL } from '@/shared/constants'

import { usePlayingAnimation } from './hooks/usePlayingAnimation'

const badgeTypes: BadgeType[] = ['primary', 'secondary', 'tertiary']

export interface ListItemProps {
  musicInfo: AnyListen.Music.MusicInfo
  listId: string
  source: AnyListen.Player.SourceType
  playing: boolean
  onPress: (musicInfo: AnyListen.Music.MusicInfo) => void
  onMore?: (musicInfo: AnyListen.Music.MusicInfo) => void
}

const ListItem = memo(({ musicInfo, listId, source, playing, onPress, onMore }: ListItemProps) => {
  const styles = useListItemStyle()
  const t = useI18n()
  const { picStyle, playIconStyle } = usePlayingAnimation(playing)
  const sourceLabels = useMemo(() => buildSourceLabel(musicInfo), [musicInfo])

  const handlePress = useCallback(() => {
    onPress(musicInfo)
  }, [onPress, musicInfo])

  const handleMorePress = useCallback(
    (event: GestureResponderEvent) => {
      event.stopPropagation()
      onMore?.(musicInfo)
    },
    [onMore, musicInfo]
  )

  const picWrapStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => [styles.pic, picStyle],
    [styles.pic, picStyle]
  )

  const metaText = musicInfo.meta.albumName ? `${musicInfo.singer} · ${musicInfo.meta.albumName}` : musicInfo.singer

  return (
    <TouchableOpacity
      activeOpacity={0.4}
      style={styles.container}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={musicInfo.name}
    >
      <View style={styles.picWrap}>
        <Animated.View style={picWrapStyle}>
          <MusicPic musicInfo={musicInfo} listId={listId} source={source} />
        </Animated.View>
        <View pointerEvents="none" style={styles.playingOverlay}>
          <Animated.View style={playIconStyle}>
            <Icon icon={PlayIcon} size={24} colorKey="--color-button-font" />
          </Animated.View>
        </View>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} size={14} numberOfLines={1}>
          {musicInfo.name}
        </Text>
        <View style={styles.metaRow}>
          {sourceLabels.length ? (
            <View style={styles.labels}>
              {sourceLabels.map((label, index) => (
                <Badge key={`${label}_${index}`} label={label} opacity={0.7} type={badgeTypes[index % badgeTypes.length]} />
              ))}
            </View>
          ) : null}
          <Text style={styles.meta} size={12} colorKey="--color-font-label" numberOfLines={1}>
            {metaText}
          </Text>
        </View>
      </View>
      <Text style={styles.interval} size={12} colorKey="--color-300" numberOfLines={1}>
        {musicInfo.interval || '--:--'}
      </Text>
      {onMore ? (
        <TouchableOpacity
          activeOpacity={0.5}
          style={styles.moreBtn}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t('btn_more')}
          onPress={handleMorePress}
        >
          <Icon icon={MenuIcon} size={20} colorKey="--color-300" />
        </TouchableOpacity>
      ) : null}
    </TouchableOpacity>
  )
})

ListItem.displayName = 'MusicListItem'

export default ListItem

export const useListItemStyle = createStyleHook({
  container: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: PADDING_HORIZONTAL,
  },
  picWrap: {
    width: 46,
    height: 46,
  },
  pic: {
    width: '100%',
    height: '100%',
  },
  playingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS,
  },
  info: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    gap: 4,
  },
  name: {
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  labels: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  meta: {
    flex: 1,
    minWidth: 0,
  },
  interval: {
    flexShrink: 0,
  },
  moreBtn: {
    width: 30,
    height: 44,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export const useListItemHeight = () => {
  const styles = useListItemStyle()
  return styles.container.height
}
