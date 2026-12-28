import Extension from '@/screens/Extension'
import Library from '@/screens/Library'
import Online from '@/screens/Online'
import OnlineSonglistDetail from '@/screens/Online/SonglistDetail'
import OnlineTopSongsDetail from '@/screens/Online/TopSongsDetail'
import PlayDetail from '@/screens/PlayDetail'
import Settings from '@/screens/Settings'

import {
  LIBRARY_SCREEN,
  ONLINE_SCREEN,
  ONLINE_SONGLIST_DETAIL_SCREEN,
  ONLINE_TOPSONGS_DETAIL_SCREEN,
  PLAY_DETAIL_SCREEN,
  EXTENSION_SCREEN,
  SETTINGS_SCREEN,
} from './screenNames'

export const screens = {
  [LIBRARY_SCREEN]: Library,
  [ONLINE_SCREEN]: Online,
  [ONLINE_SONGLIST_DETAIL_SCREEN]: OnlineSonglistDetail,
  [ONLINE_TOPSONGS_DETAIL_SCREEN]: OnlineTopSongsDetail,
  [PLAY_DETAIL_SCREEN]: PlayDetail,
  [EXTENSION_SCREEN]: Extension,
  [SETTINGS_SCREEN]: Settings,
}
