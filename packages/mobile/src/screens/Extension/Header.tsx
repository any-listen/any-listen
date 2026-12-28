import { memo, useMemo } from 'react'
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import FileExplorerIcon from '@/assets/svgs/file_explorer.svg'
import Button from '@/components/base/Button'
import type { SvgComponent } from '@/components/base/Icon'
import Tab from '@/components/base/Tab'
import { useFloatingPadding } from '@/components/common/PageContent'
import { useI18n } from '@/i18n'
import { PADDING_HORIZONTAL } from '@/shared/constants'
import { useColors } from '@/viewModules/theme/reactive'

import { EXTENSION_CONTENT_GAP, EXTENSION_HEADER_HEIGHT, VIEW_ICONS, viewTypes, type ExtensionViewType } from './shared'

export interface ExtensionTabItem {
  id: ExtensionViewType
  label: string
  icon: SvgComponent
}

interface ExtensionHeaderProps {
  value: ExtensionViewType
  topOffset: number
  onChange: (item: ExtensionTabItem) => void
  onInstallLocal: () => void
}

const ExtensionHeader = memo(({ value, topOffset, onChange, onInstallLocal }: ExtensionHeaderProps) => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()

  const tabs = useMemo<ExtensionTabItem[]>(
    () =>
      viewTypes.map((type) => ({
        id: type,
        label: t(`extension__type_${type}`),
        icon: VIEW_ICONS[type],
      })),
    [t]
  )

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
        <Tab list={tabs} itemkey="id" itemlabel="label" itemicon="icon" value={value} onChange={onChange} />
      </ScrollView>
      <Button
        icon={FileExplorerIcon}
        style={styles.installBtn}
        accessibilityLabel={t('extension.header.actions.install_local')}
        onPress={onInstallLocal}
      />
    </View>
  )
})

ExtensionHeader.displayName = 'ExtensionHeader'

export default ExtensionHeader

const useStyles = createStyleHook({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: EXTENSION_HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  installBtn: {
    flexShrink: 0,
    width: 36,
    height: 36,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
})

export const useExtensionHeaderHeight = () => {
  const styles = useStyles()
  return styles.bar.height
}

export const useExtensionContentInsets = () => {
  const floatingPadding = useFloatingPadding()
  const headerHeight = useExtensionHeaderHeight()

  return useMemo(
    () => ({
      top: floatingPadding.paddingTop + headerHeight + EXTENSION_CONTENT_GAP,
      bottom: floatingPadding.paddingBottom,
    }),
    [floatingPadding.paddingTop, floatingPadding.paddingBottom, headerHeight]
  )
}
