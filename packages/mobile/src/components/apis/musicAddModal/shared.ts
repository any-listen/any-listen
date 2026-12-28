import { showNotify } from '@/components/apis/notify'
import { i18n } from '@/i18n'
import { addListMusics, moveListMusics } from '@/viewModules/musicLibrary/store/actions'

export const addMusic = async (listId: string, musicInfos: AnyListen.Music.MusicInfo[]) => {
  await addListMusics(listId, musicInfos).catch((err: Error) => {
    showNotify(i18n.t('music_add_modal_add_failed', { err: err.message }))
    throw err
  })
  showNotify(i18n.t('music_add_modal_add_success'))
}

export const moveMusic = async (fromId: string, toId: string, musicInfos: AnyListen.Music.MusicInfo[]) => {
  await moveListMusics(fromId, toId, musicInfos).catch((err: Error) => {
    showNotify(i18n.t('music_add_modal_move_failed', { err: err.message }))
    throw err
  })
  showNotify(i18n.t('music_add_modal_move_success'))
}
