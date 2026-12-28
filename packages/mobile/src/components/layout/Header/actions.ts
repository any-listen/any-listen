import { LIST_IDS } from '@any-listen/common/constants'

import { navigate } from '@/navigation/navigate'
import { LIBRARY_SCREEN, PLAY_HISTORY_SCREEN, type NavRoute } from '@/navigation/screenNames'
import { navigationState } from '@/navigation/state'
import { setHeaderNavExpanded, setLibrarySelectedListId, switchToPrevLibraryList } from '@/viewModules/page/store/commit'
import { pageState } from '@/viewModules/page/store/state'

export const openHeaderNav = () => {
  setHeaderNavExpanded(true)
}

export const closeHeaderNav = () => {
  setHeaderNavExpanded(false)
}

export const selectHeaderNavRoute = (route: NavRoute) => {
  if (route === PLAY_HISTORY_SCREEN) {
    const isSelectedLastPlayed = pageState.librarySelectedListId === LIST_IDS.LAST_PLAYED
    const isLibraryRoute = navigationState.currentRoute === LIBRARY_SCREEN
    if (!isSelectedLastPlayed || !isLibraryRoute) {
      setLibrarySelectedListId(LIST_IDS.LAST_PLAYED)
      if (!isLibraryRoute) navigate(LIBRARY_SCREEN)
    }
    return
  }

  if (route === LIBRARY_SCREEN) {
    if (pageState.librarySelectedListId === LIST_IDS.LAST_PLAYED) switchToPrevLibraryList()
    if (navigationState.currentRoute !== LIBRARY_SCREEN) navigate(LIBRARY_SCREEN)
    return
  }

  if (navigationState.currentRoute === route) return
  navigate(route)
}
