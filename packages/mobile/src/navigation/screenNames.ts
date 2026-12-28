import type { ParamListBase } from '@react-navigation/native'

export const LIBRARY_SCREEN = 'al.LibraryScreen'
export const ONLINE_SCREEN = 'al.OnlineScreen'
export const ONLINE_SONGLIST_DETAIL_SCREEN = 'al.OnlineSonglistDetailScreen'
export const ONLINE_TOPSONGS_DETAIL_SCREEN = 'al.OnlineTopSongsDetailScreen'
export const PLAY_HISTORY_SCREEN = 'al.PlayHistoryScreen'
export const PLAY_DETAIL_SCREEN = 'al.PlayDetailScreen'
export const EXTENSION_SCREEN = 'al.ExtensionScreen'
export const SETTINGS_SCREEN = 'al.SettingsScreen'

export interface RootStackParamList extends ParamListBase {
  [LIBRARY_SCREEN]: undefined
  [ONLINE_SCREEN]: undefined
  [ONLINE_SONGLIST_DETAIL_SCREEN]: { id: string; sid: string }
  [ONLINE_TOPSONGS_DETAIL_SCREEN]: { id: string; sid: string; date?: string }
  [PLAY_HISTORY_SCREEN]: undefined
  [PLAY_DETAIL_SCREEN]: undefined
  [EXTENSION_SCREEN]: undefined
  [SETTINGS_SCREEN]: undefined
}

export type NavRoute =
  | typeof LIBRARY_SCREEN
  | typeof ONLINE_SCREEN
  | typeof PLAY_HISTORY_SCREEN
  | typeof SETTINGS_SCREEN
  | typeof EXTENSION_SCREEN

export const NAV_ROUTE_GROUPS: Record<NavRoute, Array<keyof RootStackParamList>> = {
  [LIBRARY_SCREEN]: [],
  [ONLINE_SCREEN]: [ONLINE_SONGLIST_DETAIL_SCREEN, ONLINE_TOPSONGS_DETAIL_SCREEN],
  [PLAY_HISTORY_SCREEN]: [],
  [SETTINGS_SCREEN]: [],
  [EXTENSION_SCREEN]: [],
}
export const NAV_ROUTE_ENTRIES = Object.entries(NAV_ROUTE_GROUPS) as Array<[NavRoute, Array<keyof RootStackParamList>]>

export const isNavRoute = (route: string | null): route is NavRoute => {
  if (!route) return false
  return NAV_ROUTE_ENTRIES.some(([key, routes]) => key === route || routes.includes(route))
}
