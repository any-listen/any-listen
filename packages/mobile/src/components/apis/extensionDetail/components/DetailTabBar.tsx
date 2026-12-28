import { memo, useCallback, useMemo } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import InfoIcon from '@/assets/svgs/info.svg'
import Button from '@/components/base/Button'
import Tab from '@/components/base/Tab'
import { useI18n } from '@/i18n'
import { useColors } from '@/viewModules/theme/reactive'

import type { DetailTabId, DetailTabItem } from '../shared'

export interface DetailTabBarProps {
  value: DetailTabId
  onChange: (value: DetailTabId) => void
  onOpenInfo: () => void
}

const DetailTabBar = memo(({ value, onChange, onOpenInfo }: DetailTabBarProps) => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()

  const tabList = useMemo<readonly DetailTabItem[]>(
    () => [
      { id: 'readme', label: t('extension.detail_tab_readme') },
      { id: 'contributes', label: t('extension.detail_tab_contributes') },
    ],
    [t]
  )

  const handleTabChange = useCallback(
    (item: DetailTabItem) => {
      onChange(item.id)
    },
    [onChange]
  )

  const tabBarStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.tabBar, { borderBottomColor: colors['--color-border'] }],
    [colors, styles.tabBar]
  )

  return (
    <View style={tabBarStyle}>
      <View style={styles.tabList}>
        <Tab list={tabList} itemkey="id" itemlabel="label" value={value} onChange={handleTabChange} />
      </View>
      <Button icon={InfoIcon} middle link hitSlop={8} accessibilityLabel={t('extension.more_info')} onPress={onOpenInfo}>
        {t('extension.more_info')}
      </Button>
    </View>
  )
})

DetailTabBar.displayName = 'ExtensionDetailTabBar'

export default DetailTabBar

const useStyles = createStyleHook({
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingBottom: 4,
    marginTop: 8,
    marginHorizontal: 15,
    borderBottomWidth: 0.5,
  },
  tabList: {
    flex: 1,
    minWidth: 0,
  },
})
