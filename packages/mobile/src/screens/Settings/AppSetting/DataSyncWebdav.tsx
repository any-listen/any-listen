import { CANCELED_ERROR_MSG } from '@any-listen/common/constants'
import { memo, useCallback } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { showDataMergeModeModal } from '@/components/apis/dataMergeModeModal'
import CheckboxItem from '@/components/material/form/CheckboxItem'
import InputItem from '@/components/material/form/InputItem'
import TitleContent from '@/components/material/form/TitleContent'
import { useI18n } from '@/i18n'
import { requestLocalNetworkPermission } from '@/shared/tools'
import { useSettingValue } from '@/viewModules/setting/reactive'
import { updateSetting } from '@/viewModules/setting/store/action'
import { runSyncWebDAV } from '@/viewModules/sync/store/actions'

import SyncNowButton from './SyncNowButton'

const DataSyncWebdav = memo(() => {
  const styles = useStyles()
  const t = useI18n()
  const enabled = useSettingValue('sync.webdav.enable')
  const url = useSettingValue('sync.webdav.url')
  const path = useSettingValue('sync.webdav.path')
  const username = useSettingValue('sync.webdav.username')
  const password = useSettingValue('sync.webdav.password')
  const syncEnableList = useSettingValue('sync.webdav.syncEnable.list')
  const syncEnableDislike = useSettingValue('sync.webdav.syncEnable.dislike')
  const debugEnable = useSettingValue('sync.webdav.debugEnable')

  const fieldsDisabled = enabled
  const enableDisabled = !url || !username || !path

  const updateEnable = useCallback(async (value: boolean) => {
    if (value) {
      try {
        await requestLocalNetworkPermission()
        await runSyncWebDAV(
          async () => showDataMergeModeModal('list'),
          async () => showDataMergeModeModal('dislike')
        )
      } catch (error) {
        if ((error as Error).message !== CANCELED_ERROR_MSG) console.error(error)
      }
    }
    await updateSetting({ 'sync.webdav.enable': value })
  }, [])

  const handleEnableChange = useCallback(
    (value: boolean) => {
      void updateEnable(value)
    },
    [updateEnable]
  )

  const handleUrlChange = useCallback((value: string) => {
    void updateSetting({ 'sync.webdav.url': value.trim() })
  }, [])
  const handlePathChange = useCallback((value: string) => {
    void updateSetting({ 'sync.webdav.path': value.trim() })
  }, [])
  const handleUsernameChange = useCallback((value: string) => {
    void updateSetting({ 'sync.webdav.username': value.trim() })
  }, [])
  const handlePasswordChange = useCallback((value: string) => {
    void updateSetting({ 'sync.webdav.password': value })
  }, [])
  const handleDebugEnableChange = useCallback((value: boolean) => {
    void updateSetting({ 'sync.webdav.debugEnable': value })
  }, [])
  const handleSyncListChange = useCallback((value: boolean) => {
    void updateSetting({ 'sync.webdav.syncEnable.list': value })
  }, [])
  const handleSyncDislikeChange = useCallback((value: boolean) => {
    void updateSetting({ 'sync.webdav.syncEnable.dislike': value })
  }, [])

  return (
    <TitleContent name={t('settings.dataSync.webdav')}>
      <View style={styles.content}>
        <CheckboxItem
          name={t('settings.dataSync.webdav_enable')}
          checked={enabled}
          disabled={enableDisabled}
          onChange={handleEnableChange}
        />
        <CheckboxItem
          name={t('settings.dataSync.webdav_debug_enable')}
          checked={debugEnable}
          onChange={handleDebugEnableChange}
        />
        <InputItem
          placeholder={t('settings.dataSync.webdav_url_placeholder')}
          value={url}
          keyboardType="url"
          disabled={fieldsDisabled}
          onChange={handleUrlChange}
        />
        <InputItem
          placeholder={t('settings.dataSync.webdav_path_placeholder')}
          value={path}
          disabled={fieldsDisabled}
          onChange={handlePathChange}
        />
        <InputItem
          placeholder={t('settings.dataSync.webdav_username_placeholder')}
          value={username}
          disabled={fieldsDisabled}
          onChange={handleUsernameChange}
        />
        <InputItem
          placeholder={t('settings.dataSync.webdav_password_placeholder')}
          value={password}
          password
          disabled={fieldsDisabled}
          onChange={handlePasswordChange}
        />
        <CheckboxItem
          name={t('settings.dataSync.webdav_syncEnable_list')}
          checked={syncEnableList}
          onChange={handleSyncListChange}
        />
        <CheckboxItem
          name={t('settings.dataSync.webdav_syncEnable_dislike')}
          checked={syncEnableDislike}
          onChange={handleSyncDislikeChange}
        />
        <SyncNowButton />
      </View>
    </TitleContent>
  )
})

DataSyncWebdav.displayName = 'DataSyncWebdav'

export default DataSyncWebdav

const useStyles = createStyleHook({
  content: {
    gap: 6,
  },
})
