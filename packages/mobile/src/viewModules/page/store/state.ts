import { LIST_IDS } from '@any-listen/common/constants'

export interface ScrollListToParams {
  listId: string
  source: AnyListen.Player.SourceType
  musicInfo: AnyListen.Music.MusicInfo
}

export interface InitState {
  librarySelectedListId: string
  libraryPrevSelectedListId: string
  libraryMyListDrawerOpen: boolean
  modalCount: number
  showHeader: boolean
  showPlaybar: boolean
  playbarPlaylistOpen: boolean
  playbarRect: {
    x: number
    y: number
    width: number
    height: number
  }
  headerBoxShadowOpacity: number
  headerNavExpanded: boolean
  headerRect: {
    x: number
    y: number
    width: number
    height: number
  }
  searchInputActive: boolean
  searchInputRect: {
    x: number
    y: number
    width: number
    height: number
  }
  scrollListTo: ScrollListToParams | null
}

export const pageState: InitState = {
  librarySelectedListId: LIST_IDS.DEFAULT,
  libraryPrevSelectedListId: LIST_IDS.LOVE,
  libraryMyListDrawerOpen: false,
  modalCount: 0,
  showHeader: false,
  showPlaybar: false,
  playbarPlaylistOpen: false,
  playbarRect: {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  },
  headerBoxShadowOpacity: 1,
  headerNavExpanded: false,
  headerRect: {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  },
  searchInputActive: false,
  searchInputRect: {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  },
  scrollListTo: null,
}
