import type { TranslateValues } from '@any-listen/i18n'

import InternetIcon from '@/assets/svgs/ext_grant_internet.svg'
import IsolateContextIcon from '@/assets/svgs/ext_grant_isolate_context.svg'
import MusicListIcon from '@/assets/svgs/ext_grant_music_list.svg'
import PlayerIcon from '@/assets/svgs/ext_grant_player.svg'
import type { SvgComponent } from '@/components/base/Icon'
import type { Message } from '@/i18n'
import { extI18n } from '@/viewModules/extension/i18n'

import type { ExtensionDetailData } from './shared'

type Translate = (key: keyof Message, val?: TranslateValues) => string

export interface ContributesGrantItem {
  id: AnyListen.Extension.Grant
  icon: SvgComponent
  label: string
}

export interface ContributesCardItem {
  key: string
  name: string
  description?: string
  code?: string
}

export interface ContributesInfo {
  grants: ContributesGrantItem[]
  resources: ContributesCardItem[]
  listProviders: ContributesCardItem[]
  settings: ContributesCardItem[]
  commands: ContributesCardItem[]
}

const GRANT_ICONS: Record<AnyListen.Extension.Grant, SvgComponent> = {
  internet: InternetIcon,
  isolate_context: IsolateContextIcon,
  music_list: MusicListIcon,
  player: PlayerIcon,
}

export const resolveContributesInfo = (ext: ExtensionDetailData, t: Translate): ContributesInfo => ({
  grants: (ext.grant ?? []).map((grant) => ({
    id: grant,
    icon: GRANT_ICONS[grant],
    label: t(`extension__grant_${grant}`),
  })),
  resources: (ext.contributes?.resource ?? []).map((item) => ({
    key: item.id,
    name: extI18n.t(ext.id, item.name),
    description: item.resource.map((resource) => t(`extension.resource_${resource}`)).join(' / '),
  })),
  listProviders: (ext.contributes?.listProviders ?? []).map((provider) => ({
    key: provider.id,
    name: extI18n.t(ext.id, provider.name),
    description: provider.description ? extI18n.t(ext.id, provider.description) : undefined,
  })),
  settings: (ext.contributes?.settings ?? []).map((setting) => ({
    key: setting.field,
    name: extI18n.t(ext.id, setting.name),
    description: setting.description ? extI18n.t(ext.id, setting.description) : undefined,
  })),
  commands: (ext.contributes?.commands ?? [])
    .filter((command) => !command.hidden)
    .map((command) => ({
      key: command.command,
      name: extI18n.t(ext.id, command.name),
      code: command.command,
    })),
})
