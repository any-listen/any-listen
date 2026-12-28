import { memo, useCallback } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import TitleContent from '@/components/material/form/TitleContent'
import { useI18n } from '@/i18n'
import { selectManagedFolder, type FileType } from '@/shared/nativeModules/fileSystem'
import { useSettingValue } from '@/viewModules/setting/reactive'
import { updateSetting } from '@/viewModules/setting/store/action'

const AutoBackup = memo(() => {
  const styles = useStyles()
  const t = useI18n()
  const backupPath = useSettingValue('backup.backupPath')

  const handleSelectBackupPath = useCallback(async () => {
    try {
      const folder = (await selectManagedFolder(true)) as FileType | null
      if (!folder) return
      await updateSetting({ 'backup.backupPath': folder.path })
    } catch (err) {
      console.error(err)
    }
  }, [])

  const handleResetBackupPath = useCallback(async () => {
    await updateSetting({ 'backup.backupPath': '' })
  }, [])

  return (
    <TitleContent name={t('settings.backup.auto_backup_title')} desc={t('settings.backup.auto_backup_desc')}>
      <View style={styles.content}>
        {backupPath ? (
          <Text size={13} selectable>
            {t('settings.backup.auto_backup.backup_path_label')}
            {backupPath}
          </Text>
        ) : null}
        <View style={styles.btns}>
          <Button min onPress={handleSelectBackupPath}>
            {t('settings.backup.auto_backup.change_dir')}
          </Button>
          <Button min onPress={handleResetBackupPath}>
            {t('settings.backup.auto_backup.reset_dir')}
          </Button>
        </View>
      </View>
    </TitleContent>
  )
})

AutoBackup.displayName = 'AutoBackup'

export default AutoBackup

const useStyles = createStyleHook({
  content: {
    gap: 8,
  },
  btns: {
    flexDirection: 'row',
    gap: 8,
  },
})
