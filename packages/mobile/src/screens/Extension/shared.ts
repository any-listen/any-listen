import InternetIcon from '@/assets/svgs/ext_grant_internet.svg'
import IsolateContextIcon from '@/assets/svgs/ext_grant_isolate_context.svg'
import MusicListIcon from '@/assets/svgs/ext_grant_music_list.svg'
import PlayerIcon from '@/assets/svgs/ext_grant_player.svg'
// import GearsIcon from '@/assets/svgs/gears.svg'
import OnlineStoreIcon from '@/assets/svgs/online_store.svg'
import SoftwareInstallerIcon from '@/assets/svgs/software_installer.svg'
// import UnavailableIcon from '@/assets/svgs/unavailable.svg'
import type { SvgComponent } from '@/components/base/Icon'

export const EXTENSION_HEADER_HEIGHT = 48
export const EXTENSION_CONTENT_GAP = 12

export const viewTypes = [
  'installed',
  // 'enabled', 'disabled',
  'online',
] as const

export type ExtensionViewType = (typeof viewTypes)[number]

export type InstalledViewType = Exclude<ExtensionViewType, 'online'>

export const VIEW_ICONS: Record<ExtensionViewType, SvgComponent> = {
  installed: SoftwareInstallerIcon,
  // enabled: GearsIcon,
  // disabled: UnavailableIcon,
  online: OnlineStoreIcon,
}

export const GRANT_ICONS: Record<AnyListen.Extension.Grant, SvgComponent> = {
  internet: InternetIcon,
  isolate_context: IsolateContextIcon,
  music_list: MusicListIcon,
  player: PlayerIcon,
}
