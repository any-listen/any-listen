import { useCallback, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Button from '@/components/base/Button'
import CheckBox from '@/components/base/CheckBox'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'

import type { DataMergeMode, DataMergeOverwriteMode, DataMergeSyncType } from './shared'

export interface DataMergeModeActionsProps {
  syncType: DataMergeSyncType
  hideRemoteOverwriteOption?: boolean
  onSelectMode: (mode: DataMergeMode) => void
  onSelectOverwriteMode: (mode: DataMergeOverwriteMode, isOverwrite: boolean) => void
}

const DataMergeModeActions = ({
  syncType,
  hideRemoteOverwriteOption = false,
  onSelectMode,
  onSelectOverwriteMode,
}: DataMergeModeActionsProps) => {
  const styles = useStyles()
  const t = useI18n()
  // 仅覆盖操作组的按钮依赖该状态，状态保留在此处可避免容器与其他区块重渲染
  const [isOverwrite, setIsOverwrite] = useState(false)

  const isList = syncType === 'list'
  const showOverwriteLocalRemote = !isList || !hideRemoteOverwriteOption

  const handleMergeLocalRemote = useCallback(() => {
    onSelectMode('merge_local_remote')
  }, [onSelectMode])

  const handleMergeRemoteLocal = useCallback(() => {
    onSelectMode('merge_remote_local')
  }, [onSelectMode])

  const handleCancel = useCallback(() => {
    onSelectMode('cancel')
  }, [onSelectMode])

  const handleOverwriteLocalRemote = useCallback(() => {
    onSelectOverwriteMode('overwrite_local_remote', isOverwrite)
  }, [isOverwrite, onSelectOverwriteMode])

  const handleOverwriteRemoteLocal = useCallback(() => {
    onSelectOverwriteMode('overwrite_remote_local', isOverwrite)
  }, [isOverwrite, onSelectOverwriteMode])

  return (
    <>
      <View style={styles.group}>
        <Text style={styles.label} size={14} colorKey="--color-font-label">
          {t('sync.merge_label')}
        </Text>
        <View style={styles.btns}>
          <Button onPress={handleMergeLocalRemote}>{t('sync.merge_btn_local_remote')}</Button>
          <Button onPress={handleMergeRemoteLocal}>{t('sync.merge_btn_remote_local')}</Button>
        </View>
      </View>
      <View style={styles.group}>
        <Text style={styles.label} size={14} colorKey="--color-font-label">
          {t('sync.overwrite_label')}
        </Text>
        <View style={styles.btns}>
          {showOverwriteLocalRemote ? (
            <Button onPress={handleOverwriteLocalRemote}>{t('sync.overwrite_btn_local_remote')}</Button>
          ) : null}
          <Button onPress={handleOverwriteRemoteLocal}>{t('sync.overwrite_btn_remote_local')}</Button>
        </View>
        {isList ? (
          <View style={styles.overwriteOption}>
            <CheckBox check={isOverwrite} label={t('sync.overwrite')} onChange={setIsOverwrite} />
          </View>
        ) : null}
      </View>
      <View style={styles.group}>
        <Text style={styles.label} size={14} colorKey="--color-font-label">
          {t('sync.other_label')}
        </Text>
        <View style={styles.btns}>
          <Button onPress={handleCancel}>{t('sync.overwrite_btn_cancel')}</Button>
        </View>
      </View>
    </>
  )
}

DataMergeModeActions.displayName = 'DataMergeModeActions'

export default DataMergeModeActions

const useStyles = createStyleHook({
  group: {
    gap: 4,
  },
  label: {
    marginBottom: 2,
  },
  btns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  overwriteOption: {
    marginTop: 4,
  },
})
