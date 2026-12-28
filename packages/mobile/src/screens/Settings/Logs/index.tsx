import { useCallback, useMemo, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useI18n } from '@/i18n'

import { useSettingsContentInsets } from '../TabBar'
import LogsContent from './Content'
import LogsHeader, { type LogOption } from './Header'
import type { LogType } from './shared'
import { useAppLog } from './useAppLog'
import { useExtensionLog } from './useExtensionLog'

export default function Logs() {
  const styles = useStyles()
  const t = useI18n()
  const contentInsets = useSettingsContentInsets()
  const [logType, setLogType] = useState<LogType>('app')
  const {
    types: appLogTypes,
    activeLog: activeAppLog,
    setActiveLog: setActiveAppLog,
    content: appLogContent,
    clear: clearAppLog,
  } = useAppLog(logType === 'app')
  const { items, activeId, setActiveId, content, clear } = useExtensionLog(logType === 'extension')

  const appOptions = useMemo<LogOption[]>(
    () =>
      appLogTypes.map((type) => ({
        label: t(`logs.type_${type}`),
        value: type,
      })),
    [appLogTypes, t]
  )

  const extensionOptions = useMemo<LogOption[]>(
    () =>
      items.map((item) => ({
        label: `${item.name} (${item.id})`,
        value: item.id,
      })),
    [items]
  )

  const options = logType === 'app' ? appOptions : extensionOptions
  const activeLog = logType === 'app' ? activeAppLog : activeId
  const logContent = logType === 'app' ? appLogContent : content

  const handleActiveLogChange = useCallback(
    (value: string) => {
      requestAnimationFrame(() => {
        if (logType === 'app') setActiveAppLog(value as AnyListen.LogType)
        else setActiveId(value)
      })
    },
    [logType, setActiveAppLog, setActiveId]
  )

  const handleClear = useCallback(() => {
    if (logType === 'app') void clearAppLog()
    else void clear()
  }, [clear, clearAppLog, logType])

  const containerStyle = useMemo(
    () => [
      styles.container,
      {
        paddingTop: contentInsets.top,
        paddingBottom: contentInsets.bottom,
      },
    ],
    [contentInsets.bottom, contentInsets.top, styles.container]
  )

  return (
    <View style={containerStyle}>
      <LogsHeader
        logType={logType}
        onLogTypeChange={setLogType}
        options={options}
        activeLog={activeLog}
        onActiveLogChange={handleActiveLogChange}
        onClear={handleClear}
      />
      <LogsContent content={logContent} resetKey={`${logType}:${activeLog}`} />
    </View>
  )
}

const useStyles = createStyleHook({
  container: {
    flex: 1,
  },
})
