import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  FlatList,
  TouchableOpacity,
  View,
  type LayoutChangeEvent,
  type ListRenderItem,
  type StyleProp,
  type TextStyle,
} from 'react-native'

import Text from '@/components/base/Text'
import { createStyle } from '@/shared/tools'
import { useIsLyricLineActive, useLyricLineIndex, useLyricLines } from '@/viewModules/lyric/reactive'
import type { Line } from '@/viewModules/lyric/store/state'
import { seekTo } from '@/viewModules/player/actions'
import { useStatusText } from '@/viewModules/player/reactive'
import { useSettingValue } from '@/viewModules/setting/reactive'

const ACTIVE_LINE_POSITION = 0.42
const RESUME_SCROLL_DELAY = 2000
const SPACE_RATIO = 0.38
const MIN_FONT_SIZE = 12

type TextAlign = AnyListen.AppSettingMobile['playDetail.vertical.style.align']

interface LrcLineProps {
  line: Line
  index: number
  fontSize: number
  textAlign: TextAlign
}

const LrcLine = memo(({ line, index, fontSize, textAlign }: LrcLineProps) => {
  const active = useIsLyricLineActive(index)

  const handlePress = useCallback(() => {
    seekTo(line.time / 1000)
  }, [line.time])

  const textStyle = useMemo<StyleProp<TextStyle>>(
    () => [{ textAlign, opacity: active ? 1 : 0.6, fontWeight: active ? '600' : '400' }],
    [active, textAlign]
  )
  const translationStyle = useMemo<StyleProp<TextStyle>>(
    () => [styles.translationText, { textAlign, opacity: active ? 0.9 : 0.5 }],
    [active, textAlign]
  )

  return (
    <TouchableOpacity style={styles.line} activeOpacity={0.6} onPress={handlePress}>
      <Text style={textStyle} size={fontSize} colorKey={active ? '--color-primary-font' : '--color-font'}>
        {line.text}
      </Text>
      {line.extendedLyrics.map((text, translationIndex) => (
        <Text key={`${translationIndex}_${text}`} style={translationStyle} size={fontSize * 0.8} colorKey="--color-font-label">
          {text}
        </Text>
      ))}
    </TouchableOpacity>
  )
})

LrcLine.displayName = 'PlayDetailLrcLine'

// 仅在无歌词时渲染，独立订阅播放状态文案，避免有歌词时随状态文案重渲染列表
const LyricEmpty = memo(() => {
  const statusText = useStatusText()

  return (
    <View style={styles.empty}>
      {statusText ? (
        <Text size={14} colorKey="--color-font-label" style={styles.emptyText}>
          {statusText}
        </Text>
      ) : null}
    </View>
  )
})

LyricEmpty.displayName = 'PlayDetailLyricEmpty'

export interface LyricViewProps {
  active: boolean
}

const LyricView = memo(({ active }: LyricViewProps) => {
  const lyricLines = useLyricLines()
  const activeIndex = useLyricLineIndex()
  const lrcFontSize = useSettingValue('playDetail.vertical.style.lrcFontSize')
  const textAlign = useSettingValue('playDetail.vertical.style.align')
  const fontSize = useMemo(() => Math.max(MIN_FONT_SIZE, lrcFontSize / 10), [lrcFontSize])

  const listRef = useRef<FlatList<Line>>(null)
  const activeIndexRef = useRef(activeIndex)
  const activePageRef = useRef(active)
  const isDraggingRef = useRef(false)
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [listHeight, setListHeight] = useState(0)

  useEffect(() => {
    activeIndexRef.current = activeIndex
  }, [activeIndex])

  useEffect(() => {
    activePageRef.current = active
  }, [active])

  const clearResumeTimer = useCallback(() => {
    if (!resumeTimerRef.current) return
    clearTimeout(resumeTimerRef.current)
    resumeTimerRef.current = null
  }, [])

  const clearRetryTimer = useCallback(() => {
    if (!retryTimerRef.current) return
    clearTimeout(retryTimerRef.current)
    retryTimerRef.current = null
  }, [])

  const scrollToActive = useCallback((index: number, animated = true) => {
    if (index < 0) return
    try {
      listRef.current?.scrollToIndex({ index, animated, viewPosition: ACTIVE_LINE_POSITION })
    } catch {
      // 列表尚未完成布局时忽略，等待 onScrollToIndexFailed 或后续布局重试
    }
  }, [])

  const scheduleScrollToActive = useCallback(
    (index: number, delay: number) => {
      clearRetryTimer()
      retryTimerRef.current = setTimeout(() => {
        retryTimerRef.current = null
        scrollToActive(index)
      }, delay)
    },
    [clearRetryTimer, scrollToActive]
  )

  useEffect(() => {
    if (!active || isDraggingRef.current || activeIndex < 0) return
    scrollToActive(activeIndex)
  }, [active, activeIndex, scrollToActive])

  useEffect(() => {
    isDraggingRef.current = false
    clearResumeTimer()
    clearRetryTimer()
    listRef.current?.scrollToOffset({ offset: 0, animated: false })
    if (activePageRef.current && lyricLines.length && activeIndexRef.current >= 0) {
      scheduleScrollToActive(activeIndexRef.current, 80)
    }
  }, [clearResumeTimer, clearRetryTimer, lyricLines, scheduleScrollToActive])

  useEffect(() => {
    return () => {
      clearResumeTimer()
      clearRetryTimer()
    }
  }, [clearResumeTimer, clearRetryTimer])

  const handleScrollBeginDrag = useCallback(() => {
    isDraggingRef.current = true
    clearResumeTimer()
  }, [clearResumeTimer])

  const handleScrollEndDrag = useCallback(() => {
    clearResumeTimer()
    resumeTimerRef.current = setTimeout(() => {
      resumeTimerRef.current = null
      isDraggingRef.current = false
      if (activePageRef.current && activeIndexRef.current >= 0) scrollToActive(activeIndexRef.current)
    }, RESUME_SCROLL_DELAY)
  }, [clearResumeTimer, scrollToActive])

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const height = event.nativeEvent.layout.height
    setListHeight((prev) => (prev === height ? prev : height))
  }, [])

  const handleScrollToIndexFailed = useCallback(
    (info: { index: number; averageItemLength: number }) => {
      listRef.current?.scrollToOffset({
        offset: Math.max(0, info.averageItemLength * info.index),
        animated: false,
      })
      scheduleScrollToActive(info.index, 100)
    },
    [scheduleScrollToActive]
  )

  const renderItem = useCallback<ListRenderItem<Line>>(
    ({ item, index }) => <LrcLine line={item} index={index} fontSize={fontSize} textAlign={textAlign} />,
    [fontSize, textAlign]
  )

  const keyExtractor = useCallback((item: Line, index: number) => `${index}_${item.time}`, [])

  const spaceHeight = useMemo(() => Math.max(0, Math.round(listHeight * SPACE_RATIO)), [listHeight])

  const spaceComponent = useMemo(() => <View style={{ height: spaceHeight }} />, [spaceHeight])

  if (!lyricLines.length) {
    return <LyricEmpty />
  }

  return (
    <View style={styles.root} onLayout={handleLayout}>
      <FlatList
        ref={listRef}
        data={lyricLines}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        style={styles.list}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={spaceComponent}
        ListFooterComponent={spaceComponent}
        onScrollBeginDrag={handleScrollBeginDrag}
        onScrollEndDrag={handleScrollEndDrag}
        onMomentumScrollEnd={handleScrollEndDrag}
        onScrollToIndexFailed={handleScrollToIndexFailed}
        initialNumToRender={20}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews={false}
      />
    </View>
  )
})

LyricView.displayName = 'PlayDetailLyricView'

export default LyricView

const styles = createStyle({
  root: {
    flex: 1,
    minHeight: 0,
  },
  list: {
    flex: 1,
  },
  content: {
    paddingBottom: 8,
  },
  line: {
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  translationText: {
    marginTop: 4,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    textAlign: 'center',
  },
})
