import { LIST_IDS } from '@any-listen/common/constants'

import MusicHeartIcon from '@/assets/svgs/music_heart.svg'
import PlayIcon from '@/assets/svgs/play.svg'
import TimeMachineIcon from '@/assets/svgs/time_machine.svg'
import type { SvgComponent } from '@/components/base/Icon'

export const GENERAL_LIST_TYPES: Array<AnyListen.List.MyListInfo['type']> = ['default', 'general']

export const LIST_PIC_ICON: Partial<Record<string, SvgComponent>> = {
  [LIST_IDS.LOVE]: MusicHeartIcon,
  [LIST_IDS.DEFAULT]: PlayIcon,
  [LIST_IDS.LAST_PLAYED]: TimeMachineIcon,
}

export const HEADER_HEIGHT = 60
export const PLAYER_HEIGHT = 60
export const PLAYER_MARGIN = 16
export const PADDING_HORIZONTAL = 12
export const PADDING_VERTICAL = 12
export const BORDER_RADIUS = 4

export const storageDataPrefix = {
  setting: '@setting',
  userList: '@user_list',
  viewPrevState: '@view_prev_state',

  list: '@list__',
  listScrollPosition: '@list_scroll_position',
  listPrevSelectId: '@list_prev_select_id',

  lyric: '@lyric__',
  musicUrl: '@music_url__',
  musicOtherSource: '@music_other_source__',
  playInfo: '@play_info',

  syncAuthKey: '@sync_auth_key',
  syncHost: '@sync_host',
  syncHostHistory: '@sync_host_history',

  openStoragePath: '@open_storage_path',
  selectedManagedFolder: '@selected_managed_folder',
  notificationTipEnable: '@notification_tip_enable',
  ignoringBatteryOptimizationTipEnable: '@ignoring_battery_optimization_tip_enable',

  searchHistoryList: '@search_history_list',
  listUpdateInfo: '@list_update_info',
  ignoreVersion: '@ignore_version',
  ignoreVersionFailTipTimeKey: '@ignore_version_fail_tip_time',
  leaderboardSetting: '@leaderboard_setting',
  songListSetting: '@songist_setting',
  searchSetting: '@search_setting',

  fontSize: '@font_size',

  theme: '@theme',

  cheatTip: '@cheat_tip',
  remoteLyricTip: '@remote_lyric_tip',

  dislikeList: '@dislike_list',
} as const
