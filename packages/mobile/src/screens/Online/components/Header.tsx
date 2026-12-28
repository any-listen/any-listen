import { memo, useMemo, type ReactNode } from 'react'
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import type { SvgComponent } from '@/components/base/Icon'
import Tab from '@/components/base/Tab'
import { useFloatingPadding } from '@/components/common/PageContent'
import { PADDING_HORIZONTAL } from '@/shared/constants'
import type { OnlineViewType } from '@/viewModules/resource/online/shared'
import { useColors } from '@/viewModules/theme/reactive'

import { ONLINE_CONTENT_GAP, ONLINE_HEADER_HEIGHT } from '../shared'

export interface OnlineTabItem {
  id: OnlineViewType
  icon: SvgComponent
  label: string
}

interface OnlineHeaderProps {
  list: readonly OnlineTabItem[]
  value?: OnlineViewType
  topOffset: number
  right?: ReactNode
  onChange: (item: OnlineTabItem) => void
}

const OnlineHeader = memo(({ list, value, topOffset, right, onChange }: OnlineHeaderProps) => {
  const styles = useStyles()
  const colors = useColors()

  const barStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.bar, { top: topOffset }], [styles.bar, topOffset])
  const bgStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.bg,
      {
        // 与设置页顶部 TabBar 保持一致的悬浮背景与阴影效果
        backgroundColor: colors['--color-floating-background'],
        opacity: 0.96,
        borderBottomColor: colors['--color-primary-dark-200-alpha-900'],
        boxShadow: [
          {
            offsetX: 0,
            offsetY: 1,
            blurRadius: 1,
            spreadDistance: 0,
            color: colors['--color-box-shadow-2'],
          },
        ],
      },
    ],
    [colors, styles.bg]
  )

  return (
    <View style={barStyle} pointerEvents="box-none">
      <View pointerEvents="none" style={bgStyle} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabsContent}
      >
        <Tab list={list} itemkey="id" itemlabel="label" itemicon="icon" value={value} min onChange={onChange} />
      </ScrollView>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  )
})

OnlineHeader.displayName = 'OnlineHeader'

export default OnlineHeader

export const useOnlineContentInsets = () => {
  const floatingPadding = useFloatingPadding()

  return useMemo(
    () => ({
      top: floatingPadding.paddingTop + ONLINE_HEADER_HEIGHT + ONLINE_CONTENT_GAP,
      bottom: floatingPadding.paddingBottom,
    }),
    [floatingPadding.paddingTop, floatingPadding.paddingBottom]
  )
}

const useStyles = createStyleHook({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ONLINE_HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PADDING_HORIZONTAL,
    zIndex: 2,
  },
  bg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderBottomWidth: 0.2,
  },
  tabsScroll: {
    flex: 1,
    minWidth: 0,
  },
  tabsContent: {
    alignItems: 'center',
  },
  right: {
    flexShrink: 1,
    maxWidth: '50%',
    minWidth: 0,
    marginLeft: 4,
  },
})
