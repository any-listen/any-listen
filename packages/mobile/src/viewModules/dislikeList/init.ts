import { onPlayerCreated } from '@/viewModules/player/shared'

import { registerRemoteActions, getInfo, initInfo } from './store/actions'

export const initDislikeList = () => {
  onPlayerCreated(() => {
    registerRemoteActions()

    void init()
  })
}

const init = async () => {
  initInfo(await getInfo())
}
