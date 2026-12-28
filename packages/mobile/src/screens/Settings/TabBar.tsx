import { memo, useMemo } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Tab from '@/components/base/Tab'
import { useFloatingPadding } from '@/components/common/PageContent'
import { PADDING_HORIZONTAL } from '@/shared/constants'
import { useColors } from '@/viewModules/theme/reactive'

import { SETTINGS_CONTENT_GAP, type SettingsViewType } from './shared'

export interface SettingsTabItem {
  id: SettingsViewType
  label: string
}

interface SettingsTabBarProps {
  list: readonly SettingsTabItem[]
  value: SettingsViewType
  topOffset: number
  showShadow?: boolean
  onChange: (item: SettingsTabItem) => void
}

const SettingsTabBar = memo(({ list, value, topOffset, showShadow = true, onChange }: SettingsTabBarProps) => {
  const styles = useStyles()
  const colors = useColors()

  const barStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.bar, { top: topOffset }], [styles.bar, topOffset])
  const bgStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.bg,
      {
        backgroundColor: colors['--color-floating-background'],
        opacity: 0.96,
      },
      showShadow
        ? {
            // 与歌曲列表粘性头部保持一致的悬浮背景与阴影效果
            borderBottomWidth: 0.2,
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
          }
        : null,
    ],
    [colors, showShadow, styles.bg]
  )

  return (
    <View style={barStyle} pointerEvents="box-none">
      <View pointerEvents="none" style={bgStyle} />
      <Tab list={list} itemkey="id" itemlabel="label" value={value} onChange={onChange} />
    </View>
  )
})

SettingsTabBar.displayName = 'SettingsTabBar'

export default SettingsTabBar

const useStyles = createStyleHook({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 46,
    justifyContent: 'center',
    paddingHorizontal: PADDING_HORIZONTAL,
    zIndex: 2,
  },
  bg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
})

export const useSettingsTabBarHeight = () => {
  const styles = useStyles()
  return styles.bar.height
}

export const useSettingsContentInsets = () => {
  const floatingPadding = useFloatingPadding()
  const tabBarHeight = useSettingsTabBarHeight()

  return useMemo(
    () => ({
      top: floatingPadding.paddingTop + tabBarHeight,
      bottom: floatingPadding.paddingBottom,
    }),
    [floatingPadding.paddingTop, floatingPadding.paddingBottom, tabBarHeight]
  )
}
