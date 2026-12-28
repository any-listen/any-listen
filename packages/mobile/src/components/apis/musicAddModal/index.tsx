import { showPortal } from '@/components/base/Portal'

import MusicAddModal from './App'

export const showMusicAddModal = (isMove: boolean, listId: string, musicInfos: AnyListen.Music.MusicInfo[]) => {
  if (!musicInfos.length) return
  return showPortal((close) => <MusicAddModal isMove={isMove} listId={listId} musicInfos={musicInfos} onClose={close} />)
}
