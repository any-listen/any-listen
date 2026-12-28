import { getRandom } from '@any-listen/common/utils'

import { showSimpleConfirmModal } from '@/components/apis/dialog'
import { showMusicAddModal } from '@/components/apis/musicAddModal'
import { i18n } from '@/i18n'
import { addInfo } from '@/viewModules/dislikeList/actions'
import { removeListMusics } from '@/viewModules/musicLibrary/actions'
import { addPlayLaterMusic, playList, playOnlineList } from '@/viewModules/player/store/actions'
import type { OnlineListMetaInfo } from '@/viewModules/player/store/playerActions'
import { updateSetting } from '@/viewModules/setting/store/action'
import { settingState } from '@/viewModules/setting/store/state'

import { getListMetaInfo } from './shared'
import type { ListInfo } from './type'

export const playMusic = async (
  listId: string,
  list: AnyListen.Music.MusicInfo[],
  musicInfo: AnyListen.Music.MusicInfo,
  source: AnyListen.Player.SourceType,
  metaInfo?: OnlineListMetaInfo,
  isClianHistory?: boolean
) => {
  const idx = list.findIndex((m) => m.id == musicInfo.id)
  if (idx < 0) return
  if (source === 'local') {
    await playList(listId, list, idx, isClianHistory)
  } else {
    if (!metaInfo) throw new Error('miss metaInfo for online music')
    await playOnlineList(listId, list, idx, source, metaInfo, isClianHistory)
  }
}

export const playAllMusic = async (
  listId: string,
  list: AnyListen.Music.MusicInfo[],
  source: AnyListen.Player.SourceType,
  listInfo: ListInfo
) => {
  if (!list.length) return
  const method = settingState.setting['player.togglePlayMethod']
  // 列表循环、列表随机、顺序播放本身就能达到「播放全部」的效果，无需更改模式
  if (method !== 'listLoop' && method !== 'random' && method !== 'list') {
    await updateSetting({ 'player.togglePlayMethod': 'listLoop' })
  }
  void playMusic(listId, list, list[0], source, getListMetaInfo(listInfo), true)
}

export const playRandomMusic = async (
  listId: string,
  list: AnyListen.Music.MusicInfo[],
  source: AnyListen.Player.SourceType,
  listInfo: ListInfo
) => {
  if (!list.length) return
  if (settingState.setting['player.togglePlayMethod'] !== 'random') {
    await updateSetting({ 'player.togglePlayMethod': 'random' })
  }
  void playMusic(listId, list, list[getRandom(0, list.length)], source, getListMetaInfo(listInfo), true)
}

export const showAddMusicToListModal = (listId: string, musicInfo: AnyListen.Music.MusicInfo) => {
  showMusicAddModal(false, listId, [musicInfo])
}

export const showMoveMusicToListModal = (listId: string, musicInfo: AnyListen.Music.MusicInfo) => {
  showMusicAddModal(true, listId, [musicInfo])
}

export const playMusicLater = async (
  listId: string,
  musicInfo: AnyListen.Music.MusicInfo,
  source: AnyListen.Player.SourceType
) => {
  await addPlayLaterMusic([musicInfo], listId, source)
}

export const dislikeMusic = async (musicInfo: AnyListen.Music.MusicInfo) => {
  const confirm = await showSimpleConfirmModal(
    musicInfo.singer
      ? i18n.t('music_list__dislike_music_singer_tip', { name: musicInfo.name, singer: musicInfo.singer })
      : i18n.t('music_list__dislike_music_tip', { name: musicInfo.name }),
    {
      cancelBtn: i18n.t('cancel_button_text_2'),
      confirmBtn: i18n.t('confirm_button_text'),
    }
  )
  if (!confirm) return
  await addInfo([{ name: musicInfo.name, singer: musicInfo.singer }])
}

export const removeMusic = async (listId: string, musicInfo: AnyListen.Music.MusicInfo) => {
  await removeListMusics(listId, [musicInfo.id])
}
