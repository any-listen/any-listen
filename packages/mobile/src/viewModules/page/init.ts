import { LIST_IDS } from '@any-listen/common/constants'

import { appEvent } from '@/app'
import { navigationEvent } from '@/navigation/event'
import {
  EXTENSION_SCREEN,
  isNavRoute,
  LIBRARY_SCREEN,
  ONLINE_SCREEN,
  PLAY_DETAIL_SCREEN,
  PLAY_HISTORY_SCREEN,
  SETTINGS_SCREEN,
} from '@/navigation/screenNames'
import { type NavigationState, navigationState } from '@/navigation/state'

import {
  setHeaderBoxShadowOpacity,
  setHeaderNavExpanded,
  setHeaderVisible,
  setPlaybarPlaylistOpen,
  setPlaybarVisible,
  switchToPrevLibraryList,
} from './store/commit'
import { pageState } from './store/state'

const headerVisibleScreens: Array<NavigationState['currentRoute']> = [
  LIBRARY_SCREEN,
  ONLINE_SCREEN,
  PLAY_HISTORY_SCREEN,
  SETTINGS_SCREEN,
  EXTENSION_SCREEN,
]
const playbarHiddenScreens: Array<NavigationState['currentRoute']> = [PLAY_DETAIL_SCREEN]

// 设置页、扩展页、在线资源页顶部栏与导航栏相连，需要隐藏导航栏阴影
const getHeaderBoxShadowOpacity = (route: NavigationState['currentRoute']) =>
  route === SETTINGS_SCREEN || route === EXTENSION_SCREEN || route === ONLINE_SCREEN ? 0 : 1

const applyRoutePresentation = (route: NavigationState['currentRoute']) => {
  setHeaderVisible(headerVisibleScreens.includes(route))
  setPlaybarVisible(!playbarHiddenScreens.includes(route))
  setHeaderBoxShadowOpacity(getHeaderBoxShadowOpacity(route))
  setPlaybarPlaylistOpen(false)
}

const init = () => {
  applyRoutePresentation(navigationState.currentRoute)
  setHeaderNavExpanded(false)
}

export const initPage = () => {
  appEvent.once('inited', () => {
    navigationEvent.on('routeFocus', (route) => {
      applyRoutePresentation(route)
      if (
        route !== LIBRARY_SCREEN &&
        route !== PLAY_HISTORY_SCREEN &&
        isNavRoute(route) &&
        pageState.librarySelectedListId === LIST_IDS.LAST_PLAYED
      ) {
        switchToPrevLibraryList()
      }
    })
    init()
  })
}
