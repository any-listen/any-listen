import { memo, useCallback } from 'react'
import { TouchableOpacity, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Image from '@/components/base/Image'
import Text from '@/components/base/Text'

interface TopSongsListItemProps {
  item: AnyListen.Resource.TopSongsItem
  sourceId: string
  onPress: (item: AnyListen.Resource.TopSongsItem, sourceId: string) => void
}

const TopSongsListItem = memo(({ item, sourceId, onPress }: TopSongsListItemProps) => {
  const styles = useStyles()

  const handlePress = useCallback(() => {
    onPress(item, sourceId)
  }, [item, onPress, sourceId])

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.6}
      accessibilityRole="button"
      accessibilityLabel={item.name}
      onPress={handlePress}
    >
      <View style={styles.image}>
        <Image src={item.pic} alt={item.name} />
      </View>
      <Text style={styles.name} size={13} numberOfLines={2}>
        {item.name}
      </Text>
    </TouchableOpacity>
  )
})

TopSongsListItem.displayName = 'OnlineTopSongsListItem'

export default TopSongsListItem

const useStyles = createStyleHook({
  container: {
    width: '48%',
    gap: 6,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },
  name: {
    textAlign: 'center',
  },
})
