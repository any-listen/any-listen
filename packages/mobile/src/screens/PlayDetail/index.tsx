import { useCallback } from 'react'
import { Animated, View, type ListRenderItem } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import PageContent from '@/components/common/PageContent'

import CoverPage from './components/CoverPage'
import DynamicBackground from './components/DynamicBackground'
import Header, { HEADER_BAR_HEIGHT } from './components/Header'
import LyricPage from './components/LyricPage'
import { usePlayDetailPager, type PageIndex } from './hooks/usePlayDetailPager'

const keyExtractor = (item: PageIndex) => String(item)

export default function PlayDetailScreen() {
  const styles = useStyle()
  const {
    pageIndex,
    pagerReady,
    pagerWidth,
    pagerHeight,
    pagerRef,
    scrollX,
    data,
    getItemLayout,
    handlePageLayout,
    handlePagePress,
    handleAnimatedScroll,
    syncPageFromOffset,
  } = usePlayDetailPager(HEADER_BAR_HEIGHT)

  const renderItem = useCallback<ListRenderItem<PageIndex>>(
    ({ item }) => {
      if (item === 0) return <CoverPage width={pagerWidth} height={pagerHeight} scrollX={scrollX} />
      return <LyricPage width={pagerWidth} height={pagerHeight} active={pageIndex === 1} scrollX={scrollX} />
    },
    [pageIndex, pagerHeight, pagerWidth, scrollX]
  )

  return (
    <PageContent>
      <View style={styles.root}>
        <DynamicBackground />
        <Header pageIndex={pageIndex} onPagePress={handlePagePress} />
        <View style={styles.pagerWrap} onLayout={handlePageLayout}>
          {pagerReady ? (
            <Animated.FlatList<PageIndex>
              ref={pagerRef}
              data={data}
              renderItem={renderItem}
              keyExtractor={keyExtractor}
              getItemLayout={getItemLayout}
              horizontal
              pagingEnabled
              bounces={false}
              showsHorizontalScrollIndicator={false}
              onScroll={handleAnimatedScroll}
              onMomentumScrollEnd={syncPageFromOffset}
              onScrollEndDrag={syncPageFromOffset}
              scrollEventThrottle={16}
              initialNumToRender={2}
              maxToRenderPerBatch={2}
              windowSize={3}
              removeClippedSubviews={false}
              style={styles.pager}
            />
          ) : null}
        </View>
      </View>
    </PageContent>
  )
}

const useStyle = createStyleHook({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  pagerWrap: {
    flex: 1,
    minHeight: 0,
  },
  pager: {
    flex: 1,
  },
})
