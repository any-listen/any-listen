import { initCommand } from './command/init'
import { initDislikeList } from './dislikeList/init'
import { initExtension } from './extension/init'
import { initLyric } from './lyric/init'
import { initMusicLibrary } from './musicLibrary/init'
import { initPage } from './page/init'
import { initPlayer } from './player/init'
import { initResource } from './resource/init'
import { initSetting } from './setting/init'
import { initSync } from './sync/init'
import { initTheme } from './theme/init'
import { initVersion } from './version/init'

export const initViewModules = async () => {
  initSetting()
  initPage()
  initTheme()
  initMusicLibrary()
  initPlayer()
  initLyric()
  initDislikeList()
  initExtension()
  initVersion()
  initResource()
  initSync()
  initCommand()
}
