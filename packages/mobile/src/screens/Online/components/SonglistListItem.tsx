import { memo, useCallback } from 'react'
import { TouchableOpacity, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import HeadphonesIcon from '@/assets/svgs/headphones.svg'
import MusicIcon from '@/assets/svgs/music.svg'
import Icon from '@/components/base/Icon'
import Image from '@/components/base/Image'
import Text from '@/components/base/Text'

interface SonglistListItemProps {
  item: AnyListen.Resource.SongListItem
  sourceId: string
  onPress: (item: AnyListen.Resource.SongListItem, sourceId: string) => void
}

const SonglistListItem = memo(({ item, sourceId, onPress }: SonglistListItemProps) => {
  const styles = useStyles()

  const handlePress = useCallback(() => {
    onPress(item, sourceId)
  }, [item, onPress, sourceId])

  const hasStats = item.total != null || item.play_count != null
  const showTotal = item.total != null
  const showPlayCount = item.play_count != null

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.6}
      accessibilityRole="button"
      accessibilityLabel={item.name}
      onPress={handlePress}
    >
      <View style={styles.image}>
        <Image src={item.img} alt={item.name} />
      </View>
      <View style={styles.desc}>
        <Text size={14} style={styles.name} numberOfLines={2}>
          {item.name}
        </Text>
        {item.author ? (
          <Text size={12} colorKey="--color-font-label" numberOfLines={1}>
            {item.author}
          </Text>
        ) : null}
        {item.time ? (
          <Text size={12} colorKey="--color-font-label" numberOfLines={1}>
            {item.time}
          </Text>
        ) : null}
        {hasStats ? (
          <View style={styles.stats}>
            {showTotal ? (
              <View style={styles.stat}>
                <Icon icon={MusicIcon} size={12} colorKey="--color-font-label" />
                <Text size={12} colorKey="--color-font-label" numberOfLines={1}>
                  {item.total}
                </Text>
              </View>
            ) : null}
            {showPlayCount ? (
              <View style={styles.stat}>
                <Icon icon={HeadphonesIcon} size={12} colorKey="--color-font-label" />
                <Text size={12} colorKey="--color-font-label" numberOfLines={1}>
                  {item.play_count}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  )
})

SonglistListItem.displayName = 'OnlineSonglistListItem'

export default SonglistListItem

const useStyles = createStyleHook({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 4,
    overflow: 'hidden',
    flexShrink: 0,
  },
  desc: {
    flex: 1,
    minWidth: 0,
    gap: 3,
    justifyContent: 'center',
  },
  name: {
    fontWeight: '500',
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    marginTop: 2,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
})
