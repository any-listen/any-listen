import { cloneData } from '@any-listen/common/utils'

import { getPlayInfo } from '@/modules/player'
import { playerEvent } from '@/modules/player/service'

export const createPlayer = (extension: AnyListen.Extension.Extension) => {
  const player = {
    async getPlayInfo(): Promise<AnyListen.IPCPlayer.PlayInfo> {
      const data = await getPlayInfo()
      return cloneData(data)
    },
    async playListAction(action: AnyListen.IPCPlayer.PlayListAction): Promise<void> {
      await playerEvent.playListAction(cloneData(action))
    },
    async playHistoryListAction(action: AnyListen.IPCPlayer.PlayHistoryListAction): Promise<void> {
      await playerEvent.playHistoryListAction(cloneData(action))
    },
    async playerAction(action: AnyListen.IPCPlayer.ActionPlayer): Promise<void> {
      await playerEvent.playerAction(cloneData(action))
    },
  }
  return extension.grant.includes('player') ? player : ({} as typeof player)
}
