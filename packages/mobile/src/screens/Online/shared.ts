import AlbumsIcon from '@/assets/svgs/albums.svg'
import DjIcon from '@/assets/svgs/dj.svg'
import IncreaseIcon from '@/assets/svgs/increase.svg'
import MusicLibraryIcon from '@/assets/svgs/music_library.svg'
import SearchIcon from '@/assets/svgs/search.svg'
import type { SvgComponent } from '@/components/base/Icon'
import type { OnlineViewType } from '@/viewModules/resource/online/shared'

// 头部 Tab 使用 min 紧凑尺寸，高度相应减少 8，使头部上下边距与设置页头部（46）保持一致
export const ONLINE_HEADER_HEIGHT = 38
export const ONLINE_DETAIL_HEADER_HEIGHT = 56
export const ONLINE_CONTENT_GAP = 8

export const ONLINE_VIEW_ICONS: Record<OnlineViewType, SvgComponent> = {
  search: SearchIcon,
  songlist: MusicLibraryIcon,
  topSongs: IncreaseIcon,
  album: AlbumsIcon,
  singer: DjIcon,
}
