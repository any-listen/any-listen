import { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useMemo, useRef } from 'react'
import {
  Platform,
  ScrollView,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'
import { useColors } from '@/viewModules/theme/reactive'

const BOTTOM_THRESHOLD = 24

export interface LogsContentHandle {
  scrollToBottom: (animated?: boolean) => void
}

export interface LogsContentProps {
  content: string
  resetKey?: string
}

const LogsContent = memo(
  forwardRef<LogsContentHandle, LogsContentProps>(({ content, resetKey }, ref) => {
    const styles = useStyles()
    const colors = useColors()
    const scrollRef = useRef<ScrollViewInstance>(null)
    const isBottomRef = useRef(true)

    useImperativeHandle(
      ref,
      () => ({
        scrollToBottom(animated = true) {
          scrollRef.current?.scrollToEnd({ animated })
        },
      }),
      []
    )

    useEffect(() => {
      isBottomRef.current = true
      const frame = requestAnimationFrame(() => {
        scrollRef.current?.scrollToEnd({ animated: false })
      })
      return () => {
        cancelAnimationFrame(frame)
      }
    }, [resetKey])

    useEffect(() => {
      if (!isBottomRef.current) return
      const frame = requestAnimationFrame(() => {
        scrollRef.current?.scrollToEnd({ animated: true })
      })
      return () => {
        cancelAnimationFrame(frame)
      }
    }, [content])

    const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent
      isBottomRef.current = contentSize.height - (contentOffset.y + layoutMeasurement.height) < BOTTOM_THRESHOLD
    }, [])

    const containerStyle = useMemo(
      () => [styles.container, { backgroundColor: colors['--color-primary-light-900-alpha-700'] }],
      [colors, styles.container]
    )

    return (
      <View style={containerStyle}>
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.content}
          onScroll={handleScroll}
          scrollEventThrottle={64}
          showsVerticalScrollIndicator={false}
        >
          <Text selectable size={12} style={styles.log}>
            {content}
          </Text>
        </ScrollView>
      </View>
    )
  })
)

LogsContent.displayName = 'LogsContent'

export default LogsContent

const useStyles = createStyleHook({
  container: {
    flex: 1,
    margin: 8,
    borderRadius: 6,
    overflow: 'hidden',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  log: {
    fontFamily: Platform.select({ android: 'monospace', ios: 'Menlo', default: 'monospace' }),
    lineHeight: 18,
  },
})
