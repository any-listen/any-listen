import { forwardRef, memo, useCallback, useMemo, useState } from 'react'
import { Animated, View, type ListRenderItem, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Dropdown, { type DropdownAnchor } from '@/components/base/Dropdown'
import Loading from '@/components/base/Loading'
import type { MenuList } from '@/components/base/Menu'
import Empty from '@/components/material/Empty'
import { useI18n } from '@/i18n'
import { usePlayMusicInfo } from '@/viewModules/player/reactive'

import { playAllMusic, playMusic, playRandomMusic } from './action'
import { useScrollController } from './hooks/useScrollController'
import { useStickyHeaderLayout } from './hooks/useStickyHeaderLayout'
import ListItem, { useListItemHeight } from './ListItem'
import MusicMenu from './Menu'
import MiniPlaylistHeader from './MiniPlaylistHeader'
import PlaylistHeader from './PlaylistHeader'
import { getListMetaInfo } from './shared'
import StickyHeader, { useStickyHeaderHeight } from './StickyHeader'
import type { ListInfo, ListMetaInfo, MusicListHandle } from './type'

export type { ListInfo, ListMetaInfo, MusicListHandle }

export interface MusicListProps {
  loading?: boolean
  error?: boolean
  source?: AnyListen.Player.SourceType
  showheader?: boolean
  miniheader?: boolean
  floatingPaddingTop?: number
  floatingPaddingBottom?: number
  showStickyHeader?: boolean
  footer?: React.JSX.Element
  list: AnyListen.Music.MusicInfo[]
  listinfo: ListInfo
  onscroll?: (pos: number) => void
  onStickyHeaderPercent?: (percent: number) => void
  onsave?: () => Promise<void>
  onsaveasgeneral?: () => Promise<void>
  onreload?: () => void
}

const keyExtractor = (item: AnyListen.Music.MusicInfo) => item.id

type ListMoreMenuAction = 'saveAsGeneral'

const useStyles = createStyleHook({
  root: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
  },
  empty: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

const MusicList = memo(
  forwardRef<MusicListHandle, MusicListProps>((props, ref) => {
    const {
      loading = false,
      error = false,
      source = 'local',
      showheader = true,
      miniheader = false,
      floatingPaddingTop = 0,
      floatingPaddingBottom = 0,
      showStickyHeader = true,
      footer,
      list,
      listinfo,
      onscroll,
      onStickyHeaderPercent,
      onsave,
      onsaveasgeneral,
      onreload,
    } = props

    const styles = useStyles()
    const t = useI18n()
    const playMusicInfo = usePlayMusicInfo()
    const itemHeight = useListItemHeight()
    const stickyHeight = useStickyHeaderHeight()

    const [menuVisible, setMenuVisible] = useState(false)
    const [menuMusicInfo, setMenuMusicInfo] = useState<AnyListen.Music.MusicInfo | null>(null)
    const [moreMenuAnchor, setMoreMenuAnchor] = useState<DropdownAnchor | null>(null)

    const playingMusicId = playMusicInfo?.listId === listinfo.id ? playMusicInfo.musicInfo.id : null
    const loaded = !loading && !error

    const {
      headerContainerStyle,
      handleHeaderLayout,
      effectiveHeaderHeight,
      collapseStart,
      stickyActivateOffset,
      stickyFullVisibleOffset,
      enableStickyHeader,
    } = useStickyHeaderLayout({ showHeader: showheader, showStickyHeader, floatingPaddingTop, stickyHeight })

    const { listRef, scrollY, onScroll, stickyInteractive } = useScrollController({
      ref,
      listLength: list.length,
      itemHeight,
      effectiveHeaderHeight,
      floatingPaddingTop,
      stickyHeight,
      enableStickyHeader,
      stickyActivateOffset,
      stickyFullVisibleOffset,
      onscroll,
      onStickyHeaderPercent,
    })

    const listContentStyle = useMemo<StyleProp<ViewStyle>>(
      () => (floatingPaddingBottom > 0 ? { paddingBottom: floatingPaddingBottom } : undefined),
      [floatingPaddingBottom]
    )

    const handlePlayAll = useCallback(() => {
      void playAllMusic(listinfo.id, list, source, listinfo)
    }, [list, listinfo, source])

    const handlePlayRandom = useCallback(() => {
      void playRandomMusic(listinfo.id, list, source, listinfo)
    }, [list, listinfo, source])

    const handleSave = useCallback(async () => {
      await onsave?.()
    }, [onsave])

    const handleSaveAsGeneral = useCallback(async () => {
      await onsaveasgeneral?.()
    }, [onsaveasgeneral])

    const handleMore = useCallback((anchor: DropdownAnchor) => {
      setMoreMenuAnchor(anchor)
    }, [])

    const handleMoreMenuClose = useCallback(() => {
      setMoreMenuAnchor(null)
    }, [])

    const moreMenus = useMemo<MenuList<ListMoreMenuAction>>(
      () => (onsaveasgeneral ? [{ action: 'saveAsGeneral', label: t('save_as_local_list') }] : []),
      [onsaveasgeneral, t]
    )

    const handleMoreMenuClick = useCallback(() => {
      void handleSaveAsGeneral()
    }, [handleSaveAsGeneral])

    const handleItemPress = useCallback(
      (musicInfo: AnyListen.Music.MusicInfo) => {
        requestAnimationFrame(() => {
          void playMusic(listinfo.id, list, musicInfo, source, getListMetaInfo(listinfo))
        })
      },
      [list, listinfo, source]
    )

    const handleItemMore = useCallback((musicInfo: AnyListen.Music.MusicInfo) => {
      setMenuMusicInfo(musicInfo)
      setMenuVisible(true)
    }, [])

    const getItemLayout = useCallback(
      (_data: ArrayLike<AnyListen.Music.MusicInfo> | null | undefined, index: number) => ({
        length: itemHeight,
        offset: effectiveHeaderHeight + itemHeight * index,
        index,
      }),
      [itemHeight, effectiveHeaderHeight]
    )

    const renderItem = useCallback<ListRenderItem<AnyListen.Music.MusicInfo>>(
      ({ item }) => (
        <ListItem
          musicInfo={item}
          listId={listinfo.id}
          source={source}
          playing={playingMusicId === item.id}
          onPress={handleItemPress}
          onMore={handleItemMore}
        />
      ),
      [listinfo.id, source, playingMusicId, handleItemPress, handleItemMore]
    )

    const extraData = useMemo(() => ({ playingMusicId, source, listId: listinfo.id }), [playingMusicId, source, listinfo.id])

    const listHeader = useMemo(() => {
      if (!showheader && floatingPaddingTop === 0) return undefined
      return (
        <View style={headerContainerStyle} onLayout={handleHeaderLayout}>
          {showheader ? (
            miniheader ? (
              <MiniPlaylistHeader
                musicCount={listinfo.count ?? list.length}
                disabled={loading || error}
                onPlay={handlePlayAll}
                onPlayRandom={handlePlayRandom}
                onSave={onsave ? handleSave : undefined}
                onMore={onsaveasgeneral ? handleMore : undefined}
              />
            ) : (
              <PlaylistHeader
                listInfo={listinfo}
                musicCount={listinfo.count ?? list.length}
                source={source}
                disabled={loading || error}
                onPlay={handlePlayAll}
                onPlayRandom={handlePlayRandom}
                onSave={onsave ? handleSave : undefined}
                onMore={onsaveasgeneral ? handleMore : undefined}
              />
            )
          ) : null}
        </View>
      )
    }, [
      showheader,
      miniheader,
      floatingPaddingTop,
      headerContainerStyle,
      handleHeaderLayout,
      listinfo,
      list.length,
      source,
      loading,
      error,
      handlePlayAll,
      handlePlayRandom,
      onsave,
      onsaveasgeneral,
      handleSave,
      handleMore,
    ])

    const listEmpty = useMemo(() => (loaded ? <Empty style={styles.empty} /> : undefined), [loaded, styles.empty])

    return (
      <View style={styles.root}>
        <View style={styles.listContainer}>
          <Animated.FlatList<AnyListen.Music.MusicInfo>
            ref={listRef}
            data={list}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            getItemLayout={getItemLayout}
            ListHeaderComponent={listHeader}
            ListEmptyComponent={listEmpty}
            contentContainerStyle={listContentStyle}
            ListFooterComponent={footer}
            extraData={extraData}
            onScroll={onScroll}
            scrollEventThrottle={16}
            initialNumToRender={12}
            maxToRenderPerBatch={10}
            windowSize={7}
            updateCellsBatchingPeriod={50}
            removeClippedSubviews
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          />
          {enableStickyHeader ? (
            <StickyHeader
              title={listinfo.name}
              scrollY={scrollY}
              collapseStart={collapseStart}
              topOffset={floatingPaddingTop}
              interactive={stickyInteractive}
            />
          ) : null}
        </View>
        <Loading loading={loading} error={error} onreload={onreload} />
        <MusicMenu
          visible={menuVisible}
          musicInfo={menuMusicInfo}
          listInfo={listinfo}
          source={source}
          onPlay={handleItemPress}
          onVisibleChange={setMenuVisible}
        />
        <Dropdown<ListMoreMenuAction>
          anchor={moreMenuAnchor}
          menus={moreMenus}
          onClick={handleMoreMenuClick}
          onClose={handleMoreMenuClose}
        />
      </View>
    )
  })
)

MusicList.displayName = 'MusicList'

export default MusicList
