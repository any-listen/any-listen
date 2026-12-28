import { buildSourceLabel } from '@any-listen/common/tools'
import { useCallback, useEffect, useMemo, useState, type ComponentProps } from 'react'
import { Animated, TouchableOpacity, View, type GestureResponderEvent } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import MenuIcon from '@/assets/svgs/menu_vertical.svg'
import PlayIcon from '@/assets/svgs/play.svg'
import StepIntoIcon from '@/assets/svgs/step-into.svg'
import Badge, { type BadgeType } from '@/components/base/Badge'
import Icon from '@/components/base/Icon'
import Text from '@/components/base/Text'
import MusicPic from '@/components/common/MusicPic'
import { useI18n } from '@/i18n'
import { BORDER_RADIUS, PADDING_HORIZONTAL } from '@/shared/constants'

import { getPlaylistItemMetaText, PLAYLIST_ITEM_HEIGHT } from './config'

const badgeTypes: BadgeType[] = ['primary', 'secondary', 'tertiary']

export interface PlaylistItemProps {
  info: AnyListen.Player.PlayMusicInfo
  index: number
  playing: boolean
  onPress: (index: number) => void
  onMore?: (info: AnyListen.Player.PlayMusicInfo) => void
}

const PlaylistItem = ({ info, index, playing, onPress, onMore }: PlaylistItemProps) => {
  const styles = useStyles()
  const t = useI18n()
  const { musicInfo } = info
  const sourceLabels = useMemo(() => buildSourceLabel(musicInfo), [musicInfo])
  const metaText = getPlaylistItemMetaText(musicInfo)
  const [picOpacity] = useState(() => new Animated.Value(playing ? 0.1 : 1))
  const [playIconProgress] = useState(() => new Animated.Value(playing ? 1 : 0))

  useEffect(() => {
    if (playing) playIconProgress.setValue(0)
    // 两个动画由同一个 playing 状态驱动，使用 parallel 保证同时启动，同时保留各自原有动画时长
    const anim = Animated.parallel([
      Animated.timing(picOpacity, {
        toValue: playing ? 0.1 : 1,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(playIconProgress, {
        toValue: playing ? 1 : 0,
        duration: playing ? 250 : 200,
        useNativeDriver: true,
      }),
    ])
    anim.start()
    return () => anim.stop()
  }, [playing, picOpacity, playIconProgress])

  const handlePress = useCallback(() => {
    onPress(index)
  }, [onPress, index])

  const handleMorePress = useCallback(
    (event: GestureResponderEvent) => {
      event.stopPropagation()
      onMore?.(info)
    },
    [onMore, info]
  )

  const picStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => [styles.pic, { opacity: picOpacity }],
    [styles, picOpacity]
  )

  const playIconStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: playIconProgress,
      transform: [
        {
          scale: playIconProgress.interpolate({ inputRange: [0, 1], outputRange: [1.6, 1] }),
        },
      ],
    }),
    [playIconProgress]
  )

  const contentStyle = useMemo(() => [styles.content, info.played ? styles.played : null], [styles, info.played])

  return (
    <TouchableOpacity
      activeOpacity={0.4}
      style={styles.container}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={musicInfo.name}
    >
      <View style={contentStyle}>
        <View style={styles.picWrap}>
          <Animated.View style={picStyle}>
            <MusicPic musicInfo={musicInfo} listId={info.listId} source={info.source} />
          </Animated.View>
          <View pointerEvents="none" style={styles.playingOverlay}>
            <Animated.View style={playIconStyle}>
              <Icon icon={PlayIcon} size={24} colorKey="--color-button-font" />
            </Animated.View>
          </View>
        </View>
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name} size={14} numberOfLines={1}>
              {musicInfo.name}
            </Text>
            {sourceLabels.length ? (
              <View style={styles.labels}>
                {sourceLabels.map((label, labelIndex) => (
                  <Badge
                    key={`${label}_${labelIndex}`}
                    label={label}
                    opacity={0.7}
                    type={badgeTypes[labelIndex % badgeTypes.length]}
                  />
                ))}
              </View>
            ) : null}
          </View>
          {metaText ? (
            <Text style={styles.meta} size={12} colorKey="--color-font-label" numberOfLines={1}>
              {metaText}
            </Text>
          ) : null}
        </View>
        {info.playLater ? (
          <View style={styles.playLater} accessible accessibilityLabel={t('user_list_music_menu__play_later')}>
            <Icon icon={StepIntoIcon} size={18} colorKey="--color-primary-font" />
          </View>
        ) : null}
        <Text style={styles.interval} size={12} colorKey="--color-font-label" numberOfLines={1}>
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
      </View>
    </TouchableOpacity>
  )
}

export default PlaylistItem

const useStyles = createStyleHook({
  container: {
    height: PLAYLIST_ITEM_HEIGHT,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: PADDING_HORIZONTAL,
  },
  played: {
    opacity: 0.4,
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    flexShrink: 1,
    fontWeight: '500',
  },
  labels: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  meta: {
    fontSize: 12,
  },
  playLater: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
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
