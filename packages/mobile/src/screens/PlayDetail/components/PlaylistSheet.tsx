import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import BottomSheet from '@/components/base/BottomSheet'
import Playlist from '@/components/common/Playlist'
import { useI18n } from '@/i18n'

export interface PlaylistSheetProps {
  visible: boolean
  onVisibleChange: (visible: boolean) => void
}

const PlaylistSheet = memo(({ visible, onVisibleChange }: PlaylistSheetProps) => {
  const styles = useStyle()
  const t = useI18n()

  return (
    <BottomSheet
      visible={visible}
      title={t('player__list')}
      scrollable={false}
      maxHeightRatio={0.7}
      onVisibleChange={onVisibleChange}
    >
      <View style={styles.content}>
        <Playlist paddingTop={4} paddingBottom={12} />
      </View>
    </BottomSheet>
  )
})

PlaylistSheet.displayName = 'PlaylistSheet'

export default PlaylistSheet

const useStyle = createStyleHook({
  content: {
    flex: 1,
    minHeight: 0,
  },
})
