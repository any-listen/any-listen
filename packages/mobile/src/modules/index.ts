import { appState } from '@/app'

import { initCommand } from './command'
import { initDBService } from './dbService'
import { initExtension } from './extension'
import { initAppLog } from './logs'
import { initMusicList } from './musicLibrary'
// import { initUserApi } from './userApi'
import { initPlayer } from './player'
import { initProxyServer } from './proxyServer'
import { initResources } from './resources'
import { initSync } from './sync'
import { initTheme } from './theme'
import { initUpdate } from './update'

export { initDBService }
export const initModules = async () => {
  await Promise.all([
    initAppLog(appState.dataPath),
    initPlayer(),
    initTheme(),
    initMusicList(),
    initExtension(),
    initResources(),
    initProxyServer(appState.cacheDataPath),
    initSync(),
    initCommand(),
    initUpdate(),
  ])
  // initMusicList()
  // initDielikeList()
  // initUserApi()
}
