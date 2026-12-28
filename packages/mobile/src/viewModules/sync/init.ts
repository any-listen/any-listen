import { settingEvent } from '@/viewModules/setting/store/event'

import { registerRemoteActions, getSyncState, initSyncState } from './store/actions'

const init = async () => {
  initSyncState(await getSyncState())
}

export const initSync = () => {
  settingEvent.on('inited', () => {
    registerRemoteActions()
    void init()
  })
}
