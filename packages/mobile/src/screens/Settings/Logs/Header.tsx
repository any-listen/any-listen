import { memo, useCallback, useMemo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import EraseIcon from '@/assets/svgs/erase.svg'
import Button from '@/components/base/Button'
import Selection from '@/components/base/Selection'
import Tab from '@/components/base/Tab'
import { useI18n } from '@/i18n'
import { PADDING_HORIZONTAL } from '@/shared/constants'
import { useColors } from '@/viewModules/theme/reactive'

import { logTypeTabs, type LogType } from './shared'

export interface LogOption {
  label: string
  value: string
}

interface LogTypeTabItem {
  id: LogType
  label: string
}

export interface LogsHeaderProps {
  logType: LogType
  onLogTypeChange: (type: LogType) => void
  options: readonly LogOption[]
  activeLog: string
  onActiveLogChange: (value: string) => void
  onClear: () => void
}

const LogsHeader = memo(({ logType, onLogTypeChange, options, activeLog, onActiveLogChange, onClear }: LogsHeaderProps) => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()

  const tabs = useMemo<LogTypeTabItem[]>(
    () =>
      logTypeTabs.map((type) => ({
        id: type,
        label: t(`logs.${type}`),
      })),
    [t]
  )

  const handleTabChange = useCallback(
    (item: LogTypeTabItem) => {
      onLogTypeChange(item.id)
    },
    [onLogTypeChange]
  )

  const headerStyle = useMemo(
    () => [
      styles.header,
      {
        backgroundColor: colors['--color-floating-background'],
        // 与悬浮 TabBar 保持一致的悬浮背景与阴影效果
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
    [colors, styles.header]
  )

  return (
    <View style={headerStyle}>
      <Tab list={tabs} itemkey="id" itemlabel="label" value={logType} onChange={handleTabChange} style={styles.tabs} />
      {options.length ? (
        <View style={styles.actions}>
          <View style={styles.selectionWrap}>
            <Selection
              value={activeLog}
              list={options}
              onChange={onActiveLogChange}
              title={t('settings__type_logs')}
              style={styles.selection}
            />
          </View>
          <Button icon={EraseIcon} min style={styles.clearBtn} accessibilityLabel={t('logs.btn_clear')} onPress={onClear} />
        </View>
      ) : null}
    </View>
  )
})

LogsHeader.displayName = 'LogsHeader'

export default LogsHeader

const useStyles = createStyleHook({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: PADDING_HORIZONTAL,
    paddingBottom: 6,
    borderBottomWidth: 0.2,
  },
  tabs: {
    flexShrink: 0,
  },
  actions: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  selectionWrap: {
    flex: 1,
    minWidth: 0,
  },
  selection: {
    flex: 1,
  },
  clearBtn: {
    width: 36,
    height: 36,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
})
