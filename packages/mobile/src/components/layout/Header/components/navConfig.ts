/* eslint-disable @typescript-eslint/unbound-method */
import { LIST_IDS } from '@any-listen/common/constants'
import { Easing } from 'react-native'

import InvitationIcon from '@/assets/svgs/Invitation.svg'
import MemoriesIcon from '@/assets/svgs/memories.svg'
import PuzzleIcon from '@/assets/svgs/puzzle.svg'
import SettingsIcon from '@/assets/svgs/settings.svg'
import SoundCloudIcon from '@/assets/svgs/sound_cloud.svg'
import type { SvgComponent } from '@/components/base/Icon'
import type { Message } from '@/i18n'
import {
  EXTENSION_SCREEN,
  LIBRARY_SCREEN,
  NAV_ROUTE_ENTRIES,
  ONLINE_SCREEN,
  PLAY_HISTORY_SCREEN,
  SETTINGS_SCREEN,
} from '@/navigation/screenNames'
import type { NavRoute } from '@/navigation/screenNames'
import type { NavigationState } from '@/navigation/state'

export type HeaderNavPosition = 'left' | 'right'

export type { NavRoute }
export interface NavItemConfig {
  route: NavRoute
  label: keyof Message
  icon: SvgComponent
}

export const NAV_ITEMS: readonly NavItemConfig[] = [
  { route: LIBRARY_SCREEN, label: 'my_list', icon: InvitationIcon },
  { route: ONLINE_SCREEN, label: 'online_resources', icon: SoundCloudIcon },
  { route: PLAY_HISTORY_SCREEN, label: 'list_name__last_play', icon: MemoriesIcon },
  { route: SETTINGS_SCREEN, label: 'setting', icon: SettingsIcon },
  { route: EXTENSION_SCREEN, label: 'extenstion', icon: PuzzleIcon },
]
export const REVERSED_NAV_ITEMS: readonly NavItemConfig[] = [...NAV_ITEMS].reverse()

export const NAV_EXPAND_DURATION = 220
export const NAV_COLLAPSE_DURATION = 180
export const NAV_EXPAND_EASING = Easing.out(Easing.cubic)
export const NAV_COLLAPSE_EASING = Easing.in(Easing.cubic)

export const resolveActiveNavRoute = (route: NavigationState['currentRoute'], librarySelectedListId?: string): NavRoute => {
  if (route) {
    if (route === LIBRARY_SCREEN && librarySelectedListId === LIST_IDS.LAST_PLAYED) return PLAY_HISTORY_SCREEN
    return NAV_ROUTE_ENTRIES.find(([key, routes]) => key === route || routes.includes(route))?.[0] ?? LIBRARY_SCREEN
  }
  return LIBRARY_SCREEN
}
