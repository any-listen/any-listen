import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import ListRandomIcon from '@/assets/svgs/list-random.svg'
import PlayIcon from '@/assets/svgs/play.svg'
import Button from '@/components/base/Button'
import type { DropdownAnchor } from '@/components/base/Dropdown'
import { useI18n } from '@/i18n'
import { PADDING_HORIZONTAL } from '@/shared/constants'

import SaveButtonGroup from './SaveButtonGroup'

export interface MiniPlaylistHeaderProps {
  musicCount: number
  disabled: boolean
  onPlay: () => void
  onPlayRandom: () => void
  onSave?: () => void | Promise<void>
  onMore?: (anchor: DropdownAnchor) => void
}

const MiniPlaylistHeader = memo(({ musicCount, disabled, onPlay, onPlayRandom, onSave, onMore }: MiniPlaylistHeaderProps) => {
  const styles = useStyles()
  const t = useI18n()
  const playDisabled = !musicCount || disabled

  return (
    <View style={styles.actions}>
      <Button min icon={PlayIcon} disabled={playDisabled} onPress={onPlay}>
        {t('play_all')}
      </Button>
      <Button min icon={ListRandomIcon} disabled={playDisabled} onPress={onPlayRandom}>
        {t('play_random')}
      </Button>
      <SaveButtonGroup min disabled={disabled} onSave={onSave} onMore={onMore} />
    </View>
  )
})

MiniPlaylistHeader.displayName = 'MiniPlaylistHeader'

export default MiniPlaylistHeader

const useStyles = createStyleHook({
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: PADDING_HORIZONTAL,
    paddingVertical: 6,
  },
})
