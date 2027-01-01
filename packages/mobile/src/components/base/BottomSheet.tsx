import { type ComponentProps, memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Animated,
  Easing,
  Keyboard,
  KeyboardAvoidingView,
  Modal as RNModal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { createStyleHook, useWindowSize } from '@/app/hooks'
import MultiplyIcon from '@/assets/svgs/multiply.svg'
import { useI18n } from '@/i18n'
import { PADDING_HORIZONTAL, PADDING_VERTICAL } from '@/shared/constants'
import { handleFocusedInputOutsidePress } from '@/viewModules/page/inputOutsideBlur'
import { useRegisterModal } from '@/viewModules/page/reactive'
import { useColors } from '@/viewModules/theme/reactive'

import Button from './Button'
import Text from './Text'

const BACKDROP_OPACITY = 0.45
const SHOW_DURATION = 240
const HIDE_DURATION = 200
const DEFAULT_MAX_HEIGHT_RATIO = 0.75
const DEFAULT_MAX_WIDTH = 480
const DEFAULT_MIN_HEIGHT = 150

export interface BottomSheetProps {
  visible: boolean
  /** 顶部居中显示的来源标题（小字号） */
  sourceTitle?: string
  title?: string
  /** 是否显示头部关闭按钮，默认 true */
  closeBtn?: boolean
  /** 是否允许点击遮罩关闭，默认 true */
  bgClose?: boolean
  /** 是否允许按 Android 返回键关闭，默认 true */
  keyClose?: boolean
  /** 最大高度占窗口高度的比例，默认 0.75 */
  maxHeightRatio?: number
  /** 最大高度（dp），设置后忽略 maxHeightRatio */
  maxHeight?: number
  /** 最小高度（dp），默认 150 */
  minHeight?: number
  /** 最大宽度（dp），默认 480 */
  maxWidth?: number
  /** 面板样式 */
  style?: StyleProp<ViewStyle>
  /** 内容滚动容器的样式 */
  contentStyle?: StyleProp<ViewStyle>
  /** 是否由内部 ScrollView 包裹内容，默认 true；为 false 时内容自行滚动，面板使用最大高度 */
  scrollable?: boolean
  /** 固定在面板底部的页脚内容，不随内容滚动 */
  footer?: ReactNode
  /** 请求变更可见状态（对应 Svelte 的 bind:visible） */
  onVisibleChange?: (visible: boolean) => void
  /** 关闭动画结束后回调 */
  onAfterLeave?: () => void
  children?: ReactNode
}

const BottomSheet = memo(
  ({
    visible,
    sourceTitle,
    title,
    closeBtn = true,
    bgClose = true,
    keyClose = true,
    maxHeightRatio = DEFAULT_MAX_HEIGHT_RATIO,
    maxHeight: maxHeightProp,
    minHeight = DEFAULT_MIN_HEIGHT,
    maxWidth = DEFAULT_MAX_WIDTH,
    style,
    contentStyle,
    scrollable = true,
    footer,
    onVisibleChange,
    onAfterLeave,
    children,
  }: BottomSheetProps) => {
    const styles = useStyles()
    const colors = useColors()
    const t = useI18n()
    const insets = useSafeAreaInsets()
    const windowSize = useWindowSize()

    const [rendered, setRendered] = useState(visible)
    const renderedRef = useRef(visible)
    useRegisterModal(rendered || visible)
    const [keyboardHeight, setKeyboardHeight] = useState(0)
    const progress = useRef(new Animated.Value(0)).current
    const animationRef = useRef<Animated.CompositeAnimation | null>(null)

    const onVisibleChangeRef = useRef(onVisibleChange)
    const onAfterLeaveRef = useRef(onAfterLeave)
    useEffect(() => {
      onVisibleChangeRef.current = onVisibleChange
      onAfterLeaveRef.current = onAfterLeave
    }, [onVisibleChange, onAfterLeave])

    useEffect(() => {
      let animation: Animated.CompositeAnimation
      if (visible) {
        if (!renderedRef.current) {
          renderedRef.current = true
          setRendered(true)
        }
        animation = Animated.timing(progress, {
          toValue: 1,
          duration: SHOW_DURATION,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        })
        animationRef.current = animation
        animation.start()
      } else if (renderedRef.current) {
        animation = Animated.timing(progress, {
          toValue: 0,
          duration: HIDE_DURATION,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        })
        animationRef.current = animation
        animation.start(({ finished }) => {
          if (animationRef.current === animation) animationRef.current = null
          if (!finished) return
          renderedRef.current = false
          setRendered(false)
          onAfterLeaveRef.current?.()
        })
      } else {
        return
      }
      return () => {
        animation.stop()
      }
    }, [progress, visible])

    const requestClose = useCallback(() => {
      onVisibleChangeRef.current?.(false)
    }, [])

    const handleBack = useCallback(() => {
      if (!keyClose) return
      requestClose()
    }, [keyClose, requestClose])

    useEffect(() => {
      if (!rendered) {
        setKeyboardHeight(0)
        return
      }
      const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow'
      const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide'
      const showSubscribe = Keyboard.addListener(showEvent, (event) => {
        setKeyboardHeight(event.endCoordinates.height)
      })
      const hideSubscribe = Keyboard.addListener(hideEvent, () => {
        setKeyboardHeight(0)
      })
      return () => {
        showSubscribe.remove()
        hideSubscribe.remove()
      }
    }, [rendered])

    const maxHeight = useMemo(() => {
      const baseMaxHeight = maxHeightProp ?? Math.floor(windowSize.height * maxHeightRatio)
      if (!keyboardHeight) return baseMaxHeight
      const availableHeight = windowSize.height - keyboardHeight - insets.bottom - insets.top - 8
      return Math.min(baseMaxHeight, Math.max(0, availableHeight))
    }, [insets.bottom, insets.top, keyboardHeight, maxHeightProp, maxHeightRatio, windowSize.height])

    const backdropStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
      () => [
        styles.backdrop,
        {
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, BACKDROP_OPACITY],
          }),
        },
      ],
      [progress, styles.backdrop]
    )

    const sheetStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.sheet,
        {
          maxWidth,
          maxHeight,
          height: scrollable ? undefined : maxHeight,
          minHeight: Math.min(minHeight, maxHeight),
          paddingBottom: keyboardHeight > 0 ? 0 : insets.bottom,
          backgroundColor: colors['--color-content-background'],
          boxShadow: [
            {
              offsetX: 0,
              offsetY: -2,
              blurRadius: 16,
              spreadDistance: 0,
              color: colors['--color-box-shadow'],
            },
          ],
        },
        sourceTitle && styles.sheetWithSourceTitle,
        style,
      ],
      [
        colors,
        insets.bottom,
        keyboardHeight,
        maxHeight,
        minHeight,
        maxWidth,
        scrollable,
        sourceTitle,
        style,
        styles.sheet,
        styles.sheetWithSourceTitle,
      ]
    )

    const sheetAnimatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
      () => ({
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [Math.max(1, windowSize.height), 0],
            }),
          },
        ],
      }),
      [progress, windowSize.height]
    )

    const showHeader = closeBtn || !!title

    return (
      <RNModal
        visible={rendered}
        transparent
        animationType="none"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={handleBack}
      >
        <View style={styles.root} onStartShouldSetResponderCapture={handleFocusedInputOutsidePress}>
          <Animated.View style={backdropStyle}>
            {bgClose ? <Pressable style={StyleSheet.absoluteFill} onPress={requestClose} /> : null}
          </Animated.View>
          <KeyboardAvoidingView pointerEvents="box-none" behavior="padding" style={styles.container}>
            <Animated.View style={[sheetStyle, sheetAnimatedStyle]}>
              {sourceTitle ? (
                <View style={styles.sourceTitleRow} pointerEvents="none">
                  <Text style={styles.sourceTitle} size={11} colorKey="--color-primary-dark-300-alpha-600" numberOfLines={1}>
                    {sourceTitle}
                  </Text>
                </View>
              ) : null}
              {showHeader ? (
                <View style={styles.header}>
                  <View style={styles.titleWrap}>
                    {title ? (
                      <Text style={styles.title} size={15} numberOfLines={1}>
                        {title}
                      </Text>
                    ) : null}
                  </View>
                  {closeBtn ? (
                    <Button
                      icon={MultiplyIcon}
                      min
                      link
                      hitSlop={8}
                      accessibilityLabel={t('btn_close')}
                      style={styles.closeBtn}
                      onPress={requestClose}
                    />
                  ) : null}
                </View>
              ) : null}
              {scrollable ? (
                <ScrollView
                  style={styles.scroll}
                  contentContainerStyle={contentStyle}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  bounces={false}
                >
                  {children}
                </ScrollView>
              ) : (
                <View style={[styles.fixedContent, contentStyle]}>{children}</View>
              )}
              {footer ? <View style={styles.footer}>{footer}</View> : null}
            </Animated.View>
          </KeyboardAvoidingView>
        </View>
      </RNModal>
    )
  }
)

BottomSheet.displayName = 'BottomSheet'

export default BottomSheet

const useStyles = createStyleHook({
  root: {
    flex: 1,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    flexDirection: 'column',
    overflow: 'hidden',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  sheetWithSourceTitle: {
    paddingTop: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingLeft: PADDING_HORIZONTAL,
    paddingRight: PADDING_HORIZONTAL,
  },
  sourceTitleRow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
    alignItems: 'center',
    paddingTop: 3,
    paddingHorizontal: PADDING_HORIZONTAL,
  },
  sourceTitle: {
    fontWeight: '500',
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontWeight: '600',
  },
  closeBtn: {
    paddingHorizontal: PADDING_HORIZONTAL,
    paddingVertical: PADDING_VERTICAL,
  },
  scroll: {
    flexGrow: 1,
    flexShrink: 1,
  },
  fixedContent: {
    flex: 1,
    minHeight: 0,
  },
  footer: {
    flexShrink: 0,
  },
})
