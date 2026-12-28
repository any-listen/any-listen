import { LIST_IDS } from '@any-listen/common/constants'
import { memo, useCallback, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react'
import { Animated, Easing, TouchableOpacity, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import ChatIcon from '@/assets/svgs/chat.svg'
import ListLoopIcon from '@/assets/svgs/list-loop.svg'
import ListOrderIcon from '@/assets/svgs/list-order.svg'
import ListRandomIcon from '@/assets/svgs/list-random.svg'
import ListSingleLoopIcon from '@/assets/svgs/list-single-loop.svg'
import LoveIcon from '@/assets/svgs/love.svg'
import PlaylistIcon from '@/assets/svgs/playlist.svg'
import UnavailableIcon from '@/assets/svgs/unavailable.svg'
import { showNotify } from '@/components/apis/notify'
import Icon, { type SvgComponent } from '@/components/base/Icon'
import { useI18n, type Message } from '@/i18n'
import { removeListMusics } from '@/viewModules/musicLibrary/actions'
import { collectMusic, setCollectStatus, showMusicComment } from '@/viewModules/player/actions'
import { useMusicCollect, useMusicId } from '@/viewModules/player/reactive'
import { useSettingValue } from '@/viewModules/setting/reactive'
import { updateSetting } from '@/viewModules/setting/store/action'

import PlaylistSheet from './PlaylistSheet'

type PlayMode = AnyListen.AppSettingMobile['player.togglePlayMethod']

const PLAY_MODES: readonly PlayMode[] = ['listLoop', 'random', 'list', 'singleLoop', 'none']

const PLAY_MODE_META: Record<PlayMode, { icon: SvgComponent; labelKey: keyof Message }> = {
  listLoop: { icon: ListLoopIcon, labelKey: 'player__play_toggle_mode_list_loop' },
  random: { icon: ListRandomIcon, labelKey: 'player__play_toggle_mode_random' },
  list: { icon: ListOrderIcon, labelKey: 'player__play_toggle_mode_list' },
  singleLoop: { icon: ListSingleLoopIcon, labelKey: 'player__play_toggle_mode_single_loop' },
  none: { icon: UnavailableIcon, labelKey: 'player__play_toggle_mode_none' },
}

interface ActionButtonProps {
  icon: SvgComponent
  accessibilityLabel: string
  onPress: () => void
  colorKey: ComponentProps<typeof Icon>['colorKey']
  opacity: number
  style: ComponentProps<typeof TouchableOpacity>['style']
  active?: boolean
}

const ActionButton = memo(
  ({ icon, accessibilityLabel, onPress, colorKey, opacity, style, active = false }: ActionButtonProps) => {
    const [pulse] = useState(() => new Animated.Value(1))
    const prevStateRef = useRef({ icon, active })
    const isFirstRef = useRef(true)

    // 图标或激活状态变化时给一个轻量弹跳反馈，使用原生驱动
    useEffect(() => {
      const prev = prevStateRef.current
      prevStateRef.current = { icon, active }
      if (isFirstRef.current) {
        isFirstRef.current = false
        return
      }
      if (prev.icon === icon && prev.active === active) return

      const animation = Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.2,
          duration: 110,
          easing: Easing.out((value) => Easing.quad(value)),
          useNativeDriver: true,
        }),
        Animated.spring(pulse, {
          toValue: 1,
          friction: 5,
          tension: 120,
          useNativeDriver: true,
        }),
      ])
      animation.start()
      return () => {
        animation.stop()
      }
    }, [active, icon, pulse])

    const iconStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
      () => ({ opacity, transform: [{ scale: pulse }] }),
      [opacity, pulse]
    )

    return (
      <TouchableOpacity
        style={style}
        activeOpacity={0.6}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
      >
        <Animated.View style={iconStyle}>
          <Icon icon={icon} size={24} colorKey={colorKey} />
        </Animated.View>
      </TouchableOpacity>
    )
  }
)

ActionButton.displayName = 'PlayDetailActionButton'

const ActionBar = memo(() => {
  const styles = useStyle()
  const t = useI18n()
  const togglePlayMethod = useSettingValue('player.togglePlayMethod')
  const musicId = useMusicId()
  const collect = useMusicCollect()
  const [playlistVisible, setPlaylistVisible] = useState(false)

  const modeMeta = PLAY_MODE_META[togglePlayMethod]

  const handleTogglePlayMode = useCallback(() => {
    const currentIndex = PLAY_MODES.indexOf(togglePlayMethod)
    const nextMode = PLAY_MODES[(currentIndex + 1) % PLAY_MODES.length]
    void updateSetting({ 'player.togglePlayMethod': nextMode })
    showNotify(t(PLAY_MODE_META[nextMode].labelKey))
  }, [t, togglePlayMethod])

  const handleShowPlaylist = useCallback(() => {
    setPlaylistVisible(true)
  }, [])

  const handlePlaylistVisibleChange = useCallback((visible: boolean) => {
    setPlaylistVisible(visible)
  }, [])

  const handleShowComment = useCallback(() => {
    void showMusicComment()
  }, [])

  const handleToggleCollect = useCallback(async () => {
    if (!musicId) return
    const nextCollect = !collect
    try {
      if (nextCollect) await collectMusic()
      else await removeListMusics(LIST_IDS.LOVE, [musicId])
      setCollectStatus(nextCollect)
    } catch (error) {
      showNotify((error as Error).message)
    }
  }, [collect, musicId])

  const handleToggleCollectPress = useCallback(() => {
    void handleToggleCollect()
  }, [handleToggleCollect])

  const collectLabel = useMemo(() => t(collect ? 'player__uncollect' : 'player__collect'), [collect, t])
  const collectColorKey: ComponentProps<typeof Icon>['colorKey'] = collect
    ? '--color-button-font'
    : '--color-primary-dark-100-alpha-600'
  const collectOpacity = collect ? 1 : 0.5

  return (
    <>
      <View style={styles.container}>
        <ActionButton
          style={styles.action}
          icon={modeMeta.icon}
          accessibilityLabel={t(modeMeta.labelKey)}
          colorKey="--color-font"
          opacity={0.5}
          onPress={handleTogglePlayMode}
        />
        <ActionButton
          style={styles.action}
          icon={PlaylistIcon}
          accessibilityLabel={t('player__list')}
          colorKey="--color-font"
          opacity={0.5}
          onPress={handleShowPlaylist}
        />
        <ActionButton
          style={styles.action}
          icon={ChatIcon}
          accessibilityLabel={t('music_comment.show')}
          colorKey="--color-font"
          opacity={0.5}
          onPress={handleShowComment}
        />
        <ActionButton
          style={styles.action}
          icon={LoveIcon}
          accessibilityLabel={collectLabel}
          colorKey={collectColorKey}
          opacity={collectOpacity}
          active={collect}
          onPress={handleToggleCollectPress}
        />
      </View>
      <PlaylistSheet visible={playlistVisible} onVisibleChange={handlePlaylistVisibleChange} />
    </>
  )
})

ActionBar.displayName = 'PlayDetailActionBar'

export default ActionBar

const useStyle = createStyleHook({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  action: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
})
