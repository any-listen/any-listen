import { langList } from '@any-listen/i18n'
import type { ComponentType } from 'react'

import { showNotify } from '@/components/apis/notify'
import { i18n, type Message } from '@/i18n'
import { getThemeList } from '@/modules/theme'
import { updateSetting } from '@/viewModules/setting/store/action'
import { settingState } from '@/viewModules/setting/store/state'

import About from './About'
import AutoBackup from './Backup/AutoBackup'
import Backup from './Backup/Backup'
import ExportOther from './Backup/ExportOther'
import DataSyncWebdav from './DataSyncWebdav'
import DislikedList from './DislikedList'
import ExtensionGHMirrorHosts from './ExtensionGHMirrorHosts'
import MusicCache from './MusicCache'
import NoviceGuide from './NoviceGuide'
import ResourceCache from './ResourceCache'
import Update from './Update'

export interface SettingEnumItem {
  value: string | number
  name?: keyof Message
  label?: string
  disabled?: boolean
}

interface SettingBase<T = unknown> {
  field: keyof AnyListen.AppSettingMobile
  name: keyof Message
  description?: keyof Message
  onUpdate?: (value: T) => void
  onChanged?: (value: T) => void
}

export interface SettingBoolean extends SettingBase<boolean> {
  type: 'boolean'
}

export interface SettingInput extends SettingBase<string> {
  type: 'input'
  multiline?: boolean
  keyboardType?: 'default' | 'numeric' | 'url'
  placeholder?: keyof Message
}

export interface SettingNumber extends SettingBase<number> {
  type: 'number'
  min?: number
  max?: number
  step?: number
}

export interface SettingRadio extends SettingBase<string | number> {
  type: 'radio'
  enum?: SettingEnumItem[]
  asyncEnum?: () => Promise<SettingEnumItem[]>
}

export interface SettingComponent {
  type: 'component'
  id: string
  component: ComponentType
}

export type SettingCommonItem = SettingBoolean | SettingInput | SettingNumber | SettingRadio

export type SettingListItem = SettingCommonItem | SettingComponent

export interface SettingSection {
  id: string
  name: keyof Message
  list: SettingListItem[]
}

const themeEnum = async (): Promise<SettingEnumItem[]> => {
  const { themes, userThemes } = await getThemeList()
  const list: SettingEnumItem[] = [...themes, ...userThemes].map((theme) => {
    if (theme.isCustom) return { value: theme.id, label: theme.name }
    return { value: theme.id, name: `theme_${theme.id}` as keyof Message }
  })
  return [...list, { value: 'auto', name: 'theme_auto' }]
}

const updateTheme = (value: string | number) => {
  const id = String(value)
  if (id === 'auto') {
    const currentId = settingState.setting['theme.id']
    const lightId = currentId !== 'black' && currentId !== 'auto' ? currentId : 'blue2'
    void updateSetting({ 'theme.id': id, 'theme.lightId': lightId })
    showNotify(i18n.t('settings__basic_theme_auto_desc'))
  } else {
    void updateSetting({ 'theme.id': id, 'theme.lightId': id === 'black' ? 'blue2' : id })
  }
}

export const settings: SettingSection[] = [
  {
    id: 'basic',
    name: 'settings__basic',
    list: [
      {
        field: 'theme.id',
        name: 'settings__basic_theme',
        type: 'radio',
        asyncEnum: themeEnum,
        onUpdate: updateTheme,
      },
      {
        field: 'common.langId',
        name: 'settings__basic_lang',
        type: 'radio',
        enum: langList.map((lang) => ({ value: lang.locale, label: lang.name })),
      },
      {
        field: 'common.fontSize',
        name: 'settings.basic.font_size',
        type: 'radio',
        enum: [0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.5].map((value) => ({ value, label: `${value}x` })),
      },
      {
        field: 'common.useAppFontFamily',
        name: 'settings.basic.use_app_font_family',
        description: 'settings.basic.use_app_font_family_desc',
        type: 'boolean',
      },
      {
        field: 'common.navPosition',
        name: 'settings.basic.nav_position',
        type: 'radio',
        enum: [
          { value: 'left', name: 'settings.basic.nav_position_left' },
          { value: 'right', name: 'settings.basic.nav_position_right' },
        ],
      },
      {
        field: 'common.playBarTimeStyle',
        name: 'settings.basic.play_bar_time_style',
        type: 'radio',
        enum: [
          { value: 'hidden', name: 'settings.basic.play_bar_time_style_hidden' },
          { value: 'countdown', name: 'settings.basic.play_bar_time_style_countdown' },
          { value: 'full', name: 'settings.basic.play_bar_time_style_full' },
        ],
      },
    ],
  },
  {
    id: 'player',
    name: 'settings__player',
    list: [
      {
        field: 'player.startupAutoPlay',
        name: 'settings__play_startup_auto_play',
        type: 'boolean',
      },
      {
        field: 'player.isSavePlayTime',
        name: 'settings__play_save_play_time',
        type: 'boolean',
      },
      {
        field: 'player.isShowLyricTranslation',
        name: 'settings.player.lyric_transition',
        type: 'boolean',
      },
      {
        field: 'player.isShowLyricRoma',
        name: 'settings.player.lyric_roma',
        type: 'boolean',
      },
      {
        field: 'player.isSwapLyricTranslationAndRoma',
        name: 'settings.player.lyric_trans_roma_swap',
        type: 'boolean',
      },
      {
        field: 'player.isPlayAwlrc',
        name: 'settings.player.play_awlrc',
        type: 'boolean',
      },
      {
        field: 'player.isShowMediaSessionLyric',
        name: 'settings.player.media_session_lyric',
        type: 'boolean',
      },
      {
        field: 'player.isS2t',
        name: 'settings.player.s2t',
        type: 'boolean',
      },
      {
        field: 'player.ignoreLocalLyrics',
        name: 'settings.player.ignore_local_lyrics',
        type: 'boolean',
      },
      {
        // t('settings.player.cache_size_desc')
        field: 'player.handleAudioFocus',
        name: 'settings.player.handle_audio_focus',
        type: 'boolean',
      },
      {
        field: 'player.enableAudioOffload',
        name: 'settings.player.enable_audio_offload',
        description: 'settings.player.enable_audio_offload_desc',
        type: 'boolean',
      },
      {
        field: 'player.playQuality',
        name: 'settings.player.music_quality',
        type: 'radio',
        enum: (['128k', '320k', 'flac', 'flac24bit'] as const).map((value) => ({
          value,
          name: `settings.player.music_quality_${value}` as keyof Message,
        })),
      },
      {
        field: 'player.cacheSize',
        name: 'settings.player.cache_size',
        description: 'settings.player.cache_size_desc',
        type: 'number',
        min: 128,
        max: 10240,
        step: 128,
      },
    ],
  },
  {
    id: 'playDetail',
    name: 'settings.play_detail',
    list: [
      {
        field: 'playDetail.isZoomActiveLrc',
        name: 'settings.play_detail.zoom_active_lrc',
        type: 'boolean',
      },
      {
        field: 'playDetail.isDelayScroll',
        name: 'settings.play_detail.delay_scroll',
        type: 'boolean',
      },
      {
        field: 'playDetail.isDynamicBackground',
        name: 'settings.play_detail.dynamic_background',
        type: 'boolean',
      },
    ],
  },
  {
    id: 'list',
    name: 'settings.list',
    list: [
      {
        field: 'list.addMusicLocationType',
        name: 'settings.list.add_music_location_type',
        type: 'radio',
        enum: [
          { value: 'top', name: 'settings.list.add_music_location_type_top' },
          { value: 'bottom', name: 'settings.list.add_music_location_type_bottom' },
        ],
      },
      {
        field: 'list.drawerSide',
        name: 'settings.list.drawer_side',
        type: 'radio',
        enum: [
          { value: 'left', name: 'settings.list.drawer_side_left' },
          { value: 'right', name: 'settings.list.drawer_side_right' },
        ],
      },
    ],
  },
  {
    id: 'onlineResource',
    name: 'settings.online_resource',
    list: [
      {
        field: 'onlineResource.enable',
        name: 'settings.online_resource.enable',
        description: 'settings.online_resource.enable_desc',
        type: 'boolean',
      },
    ],
  },
  {
    id: 'dataSync',
    name: 'settings.dataSync',
    list: [
      {
        type: 'component',
        id: 'dataSync.webdav',
        component: DataSyncWebdav,
      },
    ],
  },
  {
    id: 'backup',
    name: 'settings.backup',
    list: [
      {
        type: 'component',
        id: 'settings.backup.backup',
        component: Backup,
      },
      {
        type: 'component',
        id: 'settings.backup.export_other',
        component: ExportOther,
      },
      {
        type: 'component',
        id: 'settings.backup.auto_backup',
        component: AutoBackup,
      },
    ],
  },
  {
    id: 'extension',
    name: 'settings.extension',
    list: [
      {
        type: 'component',
        id: 'extension.ghMirrorHosts',
        component: ExtensionGHMirrorHosts,
      },
    ],
  },
  {
    id: 'other',
    name: 'settings.other',
    list: [
      {
        field: 'common.enableDebug',
        name: 'settings.common.enable_debug',
        description: 'settings.common.enable_debug_desc',
        type: 'boolean',
      },
      {
        field: 'theme.icon.id',
        name: 'settings.other.app_icon',
        description: 'settings.other.app_icon_desc',
        type: 'radio',
        enum: [
          { value: 'default', name: 'settings.other.app_icon_default' },
          { value: 'dark', name: 'settings.other.app_icon_dark' },
          { value: 'blue', name: 'settings.other.app_icon_blue' },
          { value: 'new_year', name: 'settings.other.app_icon_new_year' },
        ],
      },
      {
        type: 'component',
        id: 'other.resourceCache',
        component: ResourceCache,
      },
      {
        type: 'component',
        id: 'other.musicCache',
        component: MusicCache,
      },
      {
        type: 'component',
        id: 'other.dislikedList',
        component: DislikedList,
      },
      {
        type: 'component',
        id: 'other.noviceGuide',
        component: NoviceGuide,
      },
    ],
  },
  {
    id: 'update',
    name: 'settings.update',
    list: [
      {
        field: 'common.allowPreRelease',
        name: 'settings.update.allow_pre_release',
        description: 'settings.update.allow_pre_release_desc',
        type: 'boolean',
      },
      {
        field: 'common.showChangeLog',
        name: 'settings.update.show_change_log',
        description: 'settings.update.show_change_log_desc',
        type: 'boolean',
      },
      {
        type: 'component',
        id: 'update.version',
        component: Update,
      },
    ],
  },
  {
    id: 'about',
    name: 'settings__about',
    list: [
      {
        type: 'component',
        id: 'about',
        component: About,
      },
    ],
  },
]
