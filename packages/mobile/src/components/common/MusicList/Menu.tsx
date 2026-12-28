import { memo, useCallback, useMemo } from 'react'

import { showMusicCommentModal } from '@/components/apis/musicCommentModal'
import Menu, { type MenuItem, type MenuList } from '@/components/base/Menu'
import { useI18n } from '@/i18n'
import { useHasDislike } from '@/viewModules/dislikeList/reactive'

import { dislikeMusic, playMusicLater, removeMusic, showAddMusicToListModal, showMoveMusicToListModal } from './action'
import { getMusicMenuAvailability } from './shared'
import type { ListInfo } from './type'

type MusicMenuAction = 'play' | 'playLater' | 'addTo' | 'moveTo' | 'comment' | 'dislike' | 'remove'

export interface MusicMenuProps {
  visible: boolean
  musicInfo: AnyListen.Music.MusicInfo | null
  listInfo: ListInfo
  source: AnyListen.Player.SourceType
  onPlay: (musicInfo: AnyListen.Music.MusicInfo) => void
  onVisibleChange: (visible: boolean) => void
}

const MusicMenu = memo(({ visible, musicInfo, listInfo, source, onPlay, onVisibleChange }: MusicMenuProps) => {
  const t = useI18n()
  const dislikeDisabled = useHasDislike(musicInfo)
  const listId = listInfo.id

  const menus = useMemo<MenuList<MusicMenuAction>>(() => {
    if (!musicInfo) return []
    const { canMoveTo, canRemove, removeDisabled } = getMusicMenuAvailability(listInfo, source)
    const items: Array<MenuItem<MusicMenuAction> | null | false> = [
      { action: 'play', label: t('user_list_music_menu__play') },
      { action: 'playLater', label: t('user_list_music_menu__play_later') },
      null,
      { action: 'addTo', label: t('user_list_music_menu__add_to') },
      canMoveTo && { action: 'moveTo', label: t('user_list_music_menu__move_to') },
      null,
      { action: 'comment', label: t('user_list_music_menu__comment') },
      null,
      { action: 'dislike', label: t('user_list_music_menu__dislike'), disabled: dislikeDisabled },
      canRemove && {
        action: 'remove',
        label: t('user_list_music_menu__remove'),
        disabled: removeDisabled,
        colorKey: '--color-badge-tertiary',
      },
    ]
    return items.filter((item): item is MenuItem<MusicMenuAction> | null => item !== false)
  }, [musicInfo, listInfo, source, t, dislikeDisabled])

  const handleClick = useCallback(
    (item: MenuItem<MusicMenuAction>) => {
      if (!musicInfo) return
      switch (item.action) {
        case 'play':
          onPlay(musicInfo)
          break
        case 'playLater':
          void playMusicLater(listId, musicInfo, source)
          break
        case 'addTo':
          showAddMusicToListModal(listId, musicInfo)
          break
        case 'moveTo':
          showMoveMusicToListModal(listId, musicInfo)
          break
        case 'comment':
          showMusicCommentModal(musicInfo)
          break
        case 'dislike':
          void dislikeMusic(musicInfo)
          break
        case 'remove':
          void removeMusic(listId, musicInfo)
          break
        // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check
        default:
          break
      }
    },
    [listId, musicInfo, onPlay, source]
  )

  return (
    <Menu<MusicMenuAction>
      visible={visible}
      title={musicInfo?.name}
      menus={menus}
      onClick={handleClick}
      onVisibleChange={onVisibleChange}
    />
  )
})

MusicMenu.displayName = 'MusicMenu'

export default MusicMenu
