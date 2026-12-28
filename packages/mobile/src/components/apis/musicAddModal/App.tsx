import { memo, useCallback, useEffect, useMemo, useState } from 'react'

import { createStyleHook } from '@/app/hooks'
import BottomSheet from '@/components/base/BottomSheet'
import { useI18n } from '@/i18n'
import { GENERAL_LIST_TYPES } from '@/shared/constants'
import { getMusicExistListIds } from '@/viewModules/musicLibrary/actions'
import { useDefaultLists, useUserList } from '@/viewModules/musicLibrary/reactive'

import ListItem from './ListItem'
import { addMusic, moveMusic } from './shared'

export interface MusicAddModalProps {
  isMove: boolean
  listId: string
  musicInfos: AnyListen.Music.MusicInfo[]
  onClose: () => void
}

const MusicAddModal = memo(({ isMove, listId, musicInfos, onClose }: MusicAddModalProps) => {
  const styles = useStyles()
  const t = useI18n()
  const defaultLists = useDefaultLists()
  const userLists = useUserList(null)
  const [visible, setVisible] = useState(true)
  const [existListIds, setExistListIds] = useState<string[]>([])

  const title = useMemo(() => {
    if (musicInfos.length > 1) {
      return t(isMove ? 'music_add_modal__multiple_move_title' : 'music_add_modal__multiple_add_title', {
        num: musicInfos.length,
      })
    }
    return t(isMove ? 'music_add_modal__move_title' : 'music_add_modal__add_title', {
      name: musicInfos[0]?.name ?? '',
    })
  }, [isMove, musicInfos, t])

  const lists = useMemo(
    () => [...defaultLists, ...userLists].filter((list) => list.id !== listId && GENERAL_LIST_TYPES.includes(list.type)),
    [defaultLists, listId, userLists]
  )

  useEffect(() => {
    if (musicInfos.length !== 1) return
    let cancelled = false
    void getMusicExistListIds(musicInfos[0].id)
      .then((ids) => {
        if (cancelled) return
        setExistListIds(ids)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [musicInfos])

  const handleVisibleChange = useCallback((nextVisible: boolean) => {
    if (!nextVisible) setVisible(false)
  }, [])

  const handleSelect = useCallback(
    (toListId: string) => {
      if (isMove) {
        void moveMusic(listId, toListId, musicInfos)
      } else {
        void addMusic(toListId, musicInfos)
      }
      setVisible(false)
    },
    [isMove, listId, musicInfos]
  )

  return (
    <BottomSheet
      visible={visible}
      title={title}
      onVisibleChange={handleVisibleChange}
      onAfterLeave={onClose}
      contentStyle={styles.content}
    >
      {lists.map((listInfo) => (
        <ListItem key={listInfo.id} listInfo={listInfo} disabled={existListIds.includes(listInfo.id)} onSelect={handleSelect} />
      ))}
    </BottomSheet>
  )
})

MusicAddModal.displayName = 'MusicAddModal'

export default MusicAddModal

const useStyles = createStyleHook({
  content: {
    paddingHorizontal: 6,
    paddingBottom: 8,
  },
})
