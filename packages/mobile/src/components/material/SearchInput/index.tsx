import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  type ComponentProps,
  type ReactNode,
} from 'react'
import { Animated, Keyboard, View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import type { InputType } from '@/components/base/Input'
import { BORDER_RADIUS } from '@/shared/constants'
import { useColors } from '@/viewModules/theme/reactive'

import { useSearchInputFocus } from './hooks/useSearchInputFocus'
import { useSearchInputMaxHeight } from './hooks/useSearchInputMaxHeight'
import { useSearchInputRect, type SearchInputRect } from './hooks/useSearchInputRect'
import SearchInputForm from './SearchInputForm'
import SearchInputList, { type SearchInputListItem } from './SearchInputList'

export type { SearchInputListItem, SearchInputRect }

const EMPTY_LIST: SearchInputListItem[] = []

export type SearchInputContentStyle = ComponentProps<typeof Animated.View>['style']

export interface SearchInputProps {
  placeholder?: string
  /** 输入框内容（受控） */
  value: string
  /** 输入内容变化时立即回调（原始输入值） */
  oninput?: (text: string) => void
  /** 下拉候选列表（受控） */
  list?: SearchInputListItem[]
  onsubmit: (text: string) => void
  onbackbtnclick?: () => void
  onlistclick?: (index: number, id: string) => void
  small?: boolean
  big?: boolean
  disabled?: boolean
  /** 对应 Svelte 的 searchicon snippet */
  searchicon?: ReactNode
  /** 搜索框聚焦（下拉展开）状态变化时回调 */
  onActiveChange?: (active: boolean) => void
  /** 搜索框内容区域（含下拉列表）在窗口中的布局变化时回调 */
  onContentRectChange?: (rect: SearchInputRect) => void
  /** 应用于搜索框与下拉列表容器的样式 */
  contentStyle?: SearchInputContentStyle
  style?: StyleProp<ViewStyle>
}

export interface SearchInputType {
  focus: () => void
  blur: () => void
}

const SearchInput = memo(
  forwardRef<SearchInputType, SearchInputProps>(
    (
      {
        placeholder = 'Search for something...',
        value,
        oninput,
        list = EMPTY_LIST,
        onsubmit,
        onbackbtnclick,
        onlistclick,
        small = false,
        big = false,
        disabled = false,
        searchicon,
        onActiveChange,
        onContentRectChange,
        contentStyle,
        style,
      },
      ref
    ) => {
      const styles = useStyles()
      const colors = useColors()
      const inputRef = useRef<InputType>(null)
      const { visible, focusAnim, hideList, handleFocusChange } = useSearchInputFocus(list, onActiveChange)
      const { contentRef, handleContentLayout, measureContentRect } = useSearchInputRect(onContentRectChange)
      const { rootRef, handleRootLayout, maxHeight } = useSearchInputMaxHeight()

      // 挂载时的测量可能处于非最终位置（如 Header 进入动画），展开下拉时重新测量内容区域
      useEffect(() => {
        if (!visible) return
        const timer = requestAnimationFrame(measureContentRect)
        return () => {
          cancelAnimationFrame(timer)
        }
      }, [visible, measureContentRect])

      useImperativeHandle(
        ref,
        () => ({
          focus() {
            inputRef.current?.focus()
          },
          blur() {
            inputRef.current?.blur()
          },
        }),
        []
      )

      const handleSubmit = useCallback(
        (submitValue: string) => {
          hideList()
          onsubmit(submitValue.trim())
        },
        [hideList, onsubmit]
      )

      const handleClear = useCallback(() => {
        oninput?.('')
        onsubmit('')
      }, [oninput, onsubmit])

      const handleListClick = useCallback(
        (index: number, id: string) => {
          hideList()
          Keyboard.dismiss()
          onlistclick?.(index, id)
        },
        [hideList, onlistclick]
      )

      const rootStyle = useMemo<StyleProp<ViewStyle>>(
        () => [styles.root, small ? styles.rootSmall : null, style],
        [styles, small, style]
      )

      const containerStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
        () => [styles.container, contentStyle],
        [styles, contentStyle]
      )

      const contentInnerStyle = useMemo<StyleProp<ViewStyle>>(
        () => [styles.content, big ? styles.contentBig : null],
        [styles, big]
      )

      const inactiveBgStyle = useMemo<StyleProp<ViewStyle>>(
        () => [styles.bgLayer, { backgroundColor: colors['--color-primary-light-300-alpha-700'] }],
        [styles, colors]
      )

      const activeBgStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
        () => [styles.bgLayer, { backgroundColor: colors['--color-primary-light-600-alpha-100'], opacity: focusAnim }],
        [styles, colors, focusAnim]
      )

      const shadowStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
        () => [
          styles.shadowLayer,
          {
            boxShadow: [
              {
                offsetX: 0,
                offsetY: 1,
                blurRadius: 5,
                spreadDistance: 0,
                color: colors['--color-box-shadow'],
              },
            ],
            opacity: focusAnim,
          },
        ],
        [styles, colors, focusAnim]
      )

      const showListContent = visible && list.length > 0

      return (
        <View ref={rootRef} onLayout={handleRootLayout} style={rootStyle}>
          <Animated.View style={containerStyle}>
            <Animated.View pointerEvents="none" style={shadowStyle} />
            <View ref={contentRef} onLayout={handleContentLayout} style={contentInnerStyle}>
              <View pointerEvents="none" style={inactiveBgStyle} />
              <Animated.View pointerEvents="none" style={activeBgStyle} />
              <SearchInputForm
                inputRef={inputRef}
                value={value}
                placeholder={placeholder}
                disabled={disabled}
                small={small}
                searchicon={searchicon}
                onChangeText={oninput}
                onSubmit={handleSubmit}
                onClear={handleClear}
                onFocusChange={handleFocusChange}
                onBackPress={onbackbtnclick}
              />
              {showListContent ? <SearchInputList list={list} maxHeight={maxHeight} onSelect={handleListClick} /> : null}
            </View>
          </Animated.View>
        </View>
      )
    }
  )
)

SearchInput.displayName = 'SearchInput'

export default SearchInput

const useStyles = createStyleHook({
  root: {
    flex: 1,
    height: 38,
  },
  rootSmall: {
    height: 32,
  },
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  shadowLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: BORDER_RADIUS,
  },
  content: {
    overflow: 'hidden',
    borderRadius: BORDER_RADIUS,
  },
  contentBig: {
    width: '100%',
  },
  bgLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
})
