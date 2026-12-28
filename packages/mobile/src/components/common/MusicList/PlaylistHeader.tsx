import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import ClockIcon from '@/assets/svgs/clock.svg'
import HeadphonesIcon from '@/assets/svgs/headphones.svg'
import ListRandomIcon from '@/assets/svgs/list-random.svg'
import MusicIcon from '@/assets/svgs/music.svg'
import PlayIcon from '@/assets/svgs/play.svg'
import Button from '@/components/base/Button'
import type { DropdownAnchor } from '@/components/base/Dropdown'
import Icon from '@/components/base/Icon'
import Image from '@/components/base/Image'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { PADDING_HORIZONTAL, PADDING_VERTICAL } from '@/shared/constants'
import { formatPlayCount } from '@/shared/tools'

import SaveButtonGroup from './SaveButtonGroup'
import type { ListInfo } from './type'

export interface PlaylistHeaderProps {
  listInfo: ListInfo
  musicCount: number
  source: AnyListen.Player.SourceType
  disabled: boolean
  onPlay: () => void
  onPlayRandom: () => void
  onSave?: () => void | Promise<void>
  onMore?: (anchor: DropdownAnchor) => void
}

const PlaylistHeader = memo(
  ({ listInfo, musicCount, source, disabled, onPlay, onPlayRandom, onSave, onMore }: PlaylistHeaderProps) => {
    const styles = useStyles()
    const t = useI18n()

    const canSave = source !== 'local' && !!listInfo.saveable
    const playDisabled = !musicCount || disabled

    return (
      <View style={styles.container}>
        <View style={styles.top}>
          <View style={styles.cover}>
            <Image src={listInfo.pic} icon={listInfo.picIcon} />
          </View>
          <View style={styles.info}>
            <Text style={styles.title} size={20} numberOfLines={2}>
              {listInfo.name}
            </Text>
            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Icon icon={MusicIcon} size={18} colorKey="--color-font-label" />
                <Text style={styles.metaText} size={15} colorKey="--color-font-label">
                  {musicCount}
                </Text>
              </View>
              {listInfo.playCount ? (
                <View style={styles.metaItem}>
                  <Icon icon={HeadphonesIcon} size={18} colorKey="--color-font-label" />
                  <Text style={styles.metaText} size={15} colorKey="--color-font-label">
                    {formatPlayCount(listInfo.playCount)}
                  </Text>
                </View>
              ) : null}
              {listInfo.createTime ? (
                <View style={styles.metaItem}>
                  <Icon icon={ClockIcon} size={18} colorKey="--color-font-label" />
                  <Text style={styles.metaText} size={15} colorKey="--color-font-label" numberOfLines={1}>
                    {listInfo.createTime}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>
        <View style={styles.actions}>
          <Button icon={PlayIcon} disabled={playDisabled} onPress={onPlay}>
            {t('play_all')}
          </Button>
          <Button icon={ListRandomIcon} disabled={playDisabled} onPress={onPlayRandom}>
            {t('play_random')}
          </Button>
          <SaveButtonGroup disabled={disabled} onSave={canSave ? onSave : undefined} onMore={canSave ? onMore : undefined} />
        </View>
      </View>
    )
  }
)

PlaylistHeader.displayName = 'PlaylistHeader'

export default PlaylistHeader

const useStyles = createStyleHook({
  container: {
    paddingHorizontal: PADDING_HORIZONTAL,
    paddingVertical: PADDING_VERTICAL,
    gap: 12,
  },
  top: {
    flexDirection: 'row',
    gap: 14,
  },
  cover: {
    minWidth: 100,
    width: '40%',
    // height: 132,
    aspectRatio: 1,
    flexShrink: 0,
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: 10,
    paddingVertical: 6,
  },
  title: {
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 15,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
})
