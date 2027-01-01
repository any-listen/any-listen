import { dateFormat } from '@any-listen/common/common'
import { CANCELED_ERROR_MSG } from '@any-listen/common/constants'
import { memo, useCallback } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { showDataMergeModeModal } from '@/components/apis/dataMergeModeModal'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { requestLocalNetworkPermission } from '@/shared/tools'
import { useSettingValue } from '@/viewModules/setting/reactive'
import { useWebDAVSyncState } from '@/viewModules/sync/reactive'
import { runSyncWebDAV } from '@/viewModules/sync/store/actions'
import { useColors } from '@/viewModules/theme/reactive'

const SyncNowButton = memo(() => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()
  const enable = useSettingValue('sync.webdav.enable')
  const url = useSettingValue('sync.webdav.url')
  const username = useSettingValue('sync.webdav.username')
  const path = useSettingValue('sync.webdav.path')
  const syncState = useWebDAVSyncState()
  const syncStatus = syncState.status

  const isSyncing = syncStatus === 'waiting' || syncStatus === 'syncing'
  const disabled = !url || !username || !path || isSyncing

  const runSync = useCallback(async () => {
    try {
      await requestLocalNetworkPermission()
      await runSyncWebDAV(
        async () => showDataMergeModeModal('list'),
        async () => showDataMergeModeModal('dislike')
      )
    } catch (error) {
      if ((error as Error).message !== CANCELED_ERROR_MSG) console.error(error)
    }
  }, [])

  const handlePress = useCallback(() => {
    void runSync()
  }, [runSync])

  const buttonText = isSyncing
    ? syncStatus === 'syncing'
      ? t('settings.dataSync.webdav_state_syncing')
      : t('settings.dataSync.webdav_state_waiting')
    : t('settings.dataSync.webdav_sync')

  const statusText = (() => {
    switch (syncStatus) {
      case 'idle':
        if (!enable || !syncState.nextSyncTime) return ''
        return t('settings.dataSync.webdav_state_idle', { time: dateFormat(syncState.nextSyncTime) })
      case 'syncing':
        return t('settings.dataSync.webdav_state_syncing')
      case 'waiting':
        return t('settings.dataSync.webdav_state_waiting')
      case 'error':
        if (!syncState.error || syncState.error === CANCELED_ERROR_MSG) return ''
        return t('settings.dataSync.webdav_state_error', { msg: syncState.error })
    }
    return ''
  })()

  return (
    <View style={styles.container}>
      <Button disabled={disabled} onPress={handlePress}>
        {buttonText}
      </Button>
      {statusText ? (
        <Text
          style={[styles.status, { color: syncStatus === 'error' ? colors['--color-font-error'] : colors['--color-font-label'] }]}
          size={13}
        >
          {statusText}
        </Text>
      ) : null}
    </View>
  )
})

SyncNowButton.displayName = 'SyncNowButton'

export default SyncNowButton

const useStyles = createStyleHook({
  container: {
    marginTop: 8,
    gap: 8,
  },
  status: {},
})
