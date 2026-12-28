import { useFocusEffect } from '@react-navigation/native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { showNotify } from '@/components/apis/notify'
import Text from '@/components/base/Text'
import Empty from '@/components/material/Empty'
import { useI18n } from '@/i18n'
import { getAllExtensionSettings, updateExtensionSettings } from '@/viewModules/extension/store/actions'
import { extensionEvent } from '@/viewModules/extension/store/event'

import { useSettingsContentInsets } from '../TabBar'
import ExtensionList from './ExtensionList'
import SettingView from './SettingView'
import { mergeExtensionSettings } from './shared'

export default function ExtensionSetting() {
  const styles = useStyles()
  const t = useI18n()
  const contentInsets = useSettingsContentInsets()
  const [list, setList] = useState<AnyListen.Extension.ExtensionSetting[]>([])
  const [activeId, setActiveId] = useState('')
  const [loading, setLoading] = useState(true)
  const updatingRef = useRef(0)
  const reloadSeqRef = useRef(0)

  const reload = useCallback(async () => {
    const seq = ++reloadSeqRef.current
    try {
      const settings = await getAllExtensionSettings()
      if (seq !== reloadSeqRef.current) return
      setList((prev) => mergeExtensionSettings(prev, settings))
      setActiveId((prev) => (prev && settings.some((item) => item.id === prev) ? prev : (settings[0]?.id ?? '')))
    } catch (error) {
      if (seq === reloadSeqRef.current) console.error(error)
    } finally {
      if (seq === reloadSeqRef.current) setLoading(false)
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      void reload()
      return () => {
        reloadSeqRef.current += 1
      }
    }, [reload])
  )

  useEffect(() => {
    const unsubListChanged = extensionEvent.on('listChanged', () => {
      void reload()
    })
    const unsubSettingUpdated = extensionEvent.on('extenstionSettingUpdated', () => {
      // 本地更新会在完成后显式刷新，避免事件与显式刷新重复拉取
      if (updatingRef.current > 0) return
      void reload()
    })
    return () => {
      unsubListChanged()
      unsubSettingUpdated()
    }
  }, [reload])

  const activeSetting = list.find((item) => item.id === activeId) ?? (list.length ? list[0] : undefined)
  const activeExtId = activeSetting?.id ?? ''

  const handleChange = useCallback((id: string) => {
    requestAnimationFrame(() => {
      setActiveId(id)
    })
  }, [])

  const handleUpdate = useCallback(
    async (extId: string, config: Record<string, unknown>) => {
      updatingRef.current += 1
      try {
        await updateExtensionSettings(extId, config)
      } catch (error) {
        console.error(error)
        showNotify((error as Error).message)
        return
      } finally {
        updatingRef.current -= 1
      }
      await reload()
    },
    [reload]
  )

  const handleActiveUpdate = useCallback(
    (config: Record<string, unknown>) => {
      if (!activeExtId) return
      void handleUpdate(activeExtId, config)
    },
    [activeExtId, handleUpdate]
  )

  if (loading && !list.length) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text size={14}>{t('loading')}</Text>
      </View>
    )
  }

  if (!list.length) {
    return <Empty />
  }

  return (
    <View style={styles.container}>
      <ExtensionList list={list} activeId={activeExtId} onChange={handleChange} />
      {activeSetting ? (
        <View style={styles.view}>
          <SettingView
            setting={activeSetting}
            onUpdate={handleActiveUpdate}
            contentPaddingTop={contentInsets.top}
            contentPaddingBottom={contentInsets.bottom}
          />
        </View>
      ) : null}
    </View>
  )
}

const useStyles = createStyleHook({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  view: {
    flex: 1,
    minWidth: 0,
    marginLeft: 8,
    marginRight: 8,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
})
