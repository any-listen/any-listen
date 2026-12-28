import { memo, useCallback, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react'
import { Animated, Easing, ScrollView, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import MultiplyIcon from '@/assets/svgs/multiply.svg'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { BORDER_RADIUS } from '@/shared/constants'
import { extI18n } from '@/viewModules/extension/i18n'
import { useExtensionList } from '@/viewModules/extension/reactive'
import { useColors } from '@/viewModules/theme/reactive'

import type { NotifyItem } from './shared'

const SHOW_DURATION = 220
const HIDE_DURATION = 180
const FLY_DISTANCE = 30
const MIN_PAUSE_TIME = 2000
const CONTENT_MAX_HEIGHT_PADDING = 24

const cubicEasing = (value: number) => Easing.cubic(value)
const SHOW_EASING = Easing.out(cubicEasing)
const HIDE_EASING = Easing.in(cubicEasing)

const createNotifyShadow = (color: string): Pick<ViewStyle, 'boxShadow'> => ({
  boxShadow: [
    {
      offsetX: 0,
      offsetY: 1,
      blurRadius: 4,
      spreadDistance: 0,
      color,
    },
  ],
})

export interface NotifyItemProps {
  item: NotifyItem
  maxHeight: number
  onHide: (id: string) => void
  onExited: (id: string) => void
}

const NotifyItemComponent = memo(({ item, maxHeight, onHide, onExited }: NotifyItemProps) => {
  const styles = useItemStyle()
  const colors = useColors()
  const t = useI18n()
  const extensionList = useExtensionList()
  const [progress] = useState(() => new Animated.Value(0))
  const autoCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hideTimeRef = useRef(0)
  const nextHideTimeRef = useRef(0)
  const hideRequestedRef = useRef(false)

  const clearAutoCloseTimer = useCallback(() => {
    if (autoCloseTimerRef.current == null) return
    clearTimeout(autoCloseTimerRef.current)
    autoCloseTimerRef.current = null
  }, [])

  const requestHide = useCallback(() => {
    if (hideRequestedRef.current) return
    hideRequestedRef.current = true
    clearAutoCloseTimer()
    onHide(item.id)
  }, [clearAutoCloseTimer, item.id, onHide])

  const scheduleAutoCloseTimer = useCallback(() => {
    clearAutoCloseTimer()
    const remaining = hideTimeRef.current - Date.now()
    if (remaining <= 0) {
      requestHide()
      return
    }
    autoCloseTimerRef.current = setTimeout(() => {
      autoCloseTimerRef.current = null
      requestHide()
    }, remaining)
  }, [clearAutoCloseTimer, requestHide])

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: SHOW_DURATION,
      easing: SHOW_EASING,
      useNativeDriver: true,
    })
    animation.start()
    return () => {
      animation.stop()
    }
  }, [progress])

  useEffect(() => {
    if (item.duration <= 0) return
    hideTimeRef.current = Date.now() + item.duration * 1000
    scheduleAutoCloseTimer()
    return clearAutoCloseTimer
  }, [clearAutoCloseTimer, item.duration, scheduleAutoCloseTimer])

  useEffect(() => {
    if (!item.closing) return
    hideRequestedRef.current = true
    clearAutoCloseTimer()
    const animation = Animated.timing(progress, {
      toValue: 0,
      duration: HIDE_DURATION,
      easing: HIDE_EASING,
      useNativeDriver: true,
    })
    animation.start(({ finished }) => {
      if (finished) onExited(item.id)
    })
    return () => {
      animation.stop()
    }
  }, [clearAutoCloseTimer, item.closing, item.id, onExited, progress])

  // 移动端没有 hover，按住内容时暂停自动关闭
  const handleTouchStart = useCallback(() => {
    if (item.duration <= 0 || hideRequestedRef.current) return
    clearAutoCloseTimer()
    nextHideTimeRef.current = Math.max(MIN_PAUSE_TIME, hideTimeRef.current - Date.now())
  }, [clearAutoCloseTimer, item.duration])

  const handleTouchEnd = useCallback(() => {
    if (item.duration <= 0 || hideRequestedRef.current) return
    hideTimeRef.current = Date.now() + nextHideTimeRef.current
    scheduleAutoCloseTimer()
  }, [item.duration, scheduleAutoCloseTimer])

  const extensionName = useMemo(() => {
    if (!item.extId) return ''
    const extension = extensionList.find((ext) => ext.id === item.extId)
    return extension ? extI18n.t(item.extId, extension.name) : ''
  }, [extensionList, item.extId])

  const animatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: progress,
      transform: [
        {
          translateY: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [FLY_DISTANCE, 0],
          }),
        },
      ],
    }),
    [progress]
  )

  const containerStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => [
      styles.container,
      {
        backgroundColor: colors['--color-content-background'],
        ...createNotifyShadow(colors['--color-box-shadow']),
        maxHeight,
      },
      animatedStyle,
    ],
    [styles.container, colors, maxHeight, animatedStyle]
  )

  const contentMaxHeight = Math.max(0, maxHeight - CONTENT_MAX_HEIGHT_PADDING)

  return (
    <Animated.View
      accessibilityRole="alert"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      style={containerStyle}
    >
      <ScrollView style={[styles.contentScroll, { maxHeight: contentMaxHeight }]} showsVerticalScrollIndicator={false}>
        <Text style={styles.content} size={13} selectable={item.selectable}>
          {extensionName ? (
            <Text style={styles.extensionName} size={12} colorKey="--color-primary-dark-500-alpha-300">
              [{extensionName}]
            </Text>
          ) : null}
          {item.message}
        </Text>
      </ScrollView>
      <Button
        icon={MultiplyIcon}
        min
        link
        hitSlop={8}
        accessibilityLabel={t('btn_close')}
        style={styles.closeBtn}
        onPress={requestHide}
      />
    </Animated.View>
  )
})

NotifyItemComponent.displayName = 'NotifyItem'

export default NotifyItemComponent

const useItemStyle = createStyleHook({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 5,
    minWidth: 100,
    maxWidth: '80%',
    padding: 10,
    borderRadius: BORDER_RADIUS,
  },
  contentScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  content: {
    paddingVertical: 0.5,
    lineHeight: 17,
  },
  extensionName: {
    marginRight: 4,
  },
  closeBtn: {
    marginLeft: 4,
    opacity: 0.4,
  },
})
