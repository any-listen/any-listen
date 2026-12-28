import { memo } from 'react'
import { Animated, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import MusicList from '@/components/common/MusicList'
import { useFloatingPadding } from '@/components/common/PageContent'
import { useRevealAnimation } from '@/shared/hooks/useRevealAnimation'

import { useLibraryHeaderShadow } from './useLibraryHeaderShadow'
import { useLibraryList } from './useLibraryList'

const LibraryList = memo(() => {
  const styles = useListStyles()
  const floatingPadding = useFloatingPadding()
  const { listInfo, list, loading, error, firstLoadDone, reload, musicListRef, handleScroll } = useLibraryList()
  const handleStickyHeaderPercent = useLibraryHeaderShadow()
  const revealStyle = useRevealAnimation(firstLoadDone)

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.reveal, revealStyle]}>
        {listInfo ? (
          <MusicList
            ref={musicListRef}
            loading={loading}
            error={error}
            onreload={reload}
            floatingPaddingTop={floatingPadding.paddingTop}
            floatingPaddingBottom={floatingPadding.paddingBottom}
            onStickyHeaderPercent={handleStickyHeaderPercent}
            onscroll={handleScroll}
            list={list}
            listinfo={listInfo}
          />
        ) : null}
      </Animated.View>
    </View>
  )
})

LibraryList.displayName = 'LibraryList'

export default LibraryList

const useListStyles = createStyleHook({
  root: {
    flex: 1,
  },
  reveal: {
    flex: 1,
  },
})
