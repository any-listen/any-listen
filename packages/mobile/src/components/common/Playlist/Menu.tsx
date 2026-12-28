import { memo, useCallback, useMemo } from 'react'

import Menu, { type MenuItem, type MenuList } from '@/components/base/Menu'
import { useI18n } from '@/i18n'

import { removePlaylistItem } from './actions'

type PlaylistMenuAction = 'remove'

export interface PlaylistMenuProps {
  visible: boolean
  info: AnyListen.Player.PlayMusicInfo | null
  onVisibleChange: (visible: boolean) => void
}

const PlaylistMenu = memo(({ visible, info, onVisibleChange }: PlaylistMenuProps) => {
  const t = useI18n()

  const menus = useMemo<MenuList<PlaylistMenuAction>>(
    () => [
      {
        action: 'remove',
        label: t('user_list_music_menu__remove'),
        colorKey: '--color-badge-tertiary',
      },
    ],
    [t]
  )

  const handleClick = useCallback(
    (_item: MenuItem<PlaylistMenuAction>) => {
      if (!info) return
      removePlaylistItem(info.itemId)
    },
    [info]
  )

  return (
    <Menu<PlaylistMenuAction>
      visible={visible}
      title={info?.musicInfo.name}
      menus={menus}
      onClick={handleClick}
      onVisibleChange={onVisibleChange}
    />
  )
})

PlaylistMenu.displayName = 'PlaylistMenu'

export default PlaylistMenu
