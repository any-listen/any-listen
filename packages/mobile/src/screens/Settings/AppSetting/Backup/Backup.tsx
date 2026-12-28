import { CANCELED_ERROR_MSG, CONFIG_FILE_EXT } from '@any-listen/common/constants'
import { memo, useCallback } from 'react'
import { View } from 'react-native'

import { appState } from '@/app'
import { createStyleHook } from '@/app/hooks'
import { showBackupTypeSelectModal } from '@/components/apis/backupTypeSelectModal'
import { showDataMergeModeModal } from '@/components/apis/dataMergeModeModal'
import { showNotify } from '@/components/apis/notify'
import Button from '@/components/base/Button'
import TitleContent from '@/components/material/form/TitleContent'
import { useI18n } from '@/i18n'
import { exportData, importData } from '@/modules/backup'
import { joinFilePath, selectFile, selectManagedFolder, unlink, type FileType } from '@/shared/nativeModules/fileSystem'

const isCanceledError = (err: unknown) => err instanceof Error && err.message === CANCELED_ERROR_MSG

const Backup = memo(() => {
  const styles = useStyles()
  const t = useI18n()

  const handleExportData = useCallback(async () => {
    let types: AnyListen.BackupType[]
    try {
      types = await showBackupTypeSelectModal('export')
    } catch (err) {
      if (!isCanceledError(err)) console.error(err)
      return
    }
    if (!types.length) return

    try {
      const folder = (await selectManagedFolder()) as FileType | null
      if (!folder) return
      const path = joinFilePath(folder.path, `any-listen.backup${CONFIG_FILE_EXT}`)
      await exportData(path, types)
      showNotify(t('settings.backup.export_success'))
    } catch (err) {
      console.error(err)
      showNotify(t('settings.backup.export_failed', { err: err instanceof Error ? err.message : String(err) }))
    }
  }, [t])

  const handleImportData = useCallback(
    async (path: string) => {
      let selectedTypes: AnyListen.BackupType[] = []
      try {
        await importData(
          path,
          async (types) => {
            selectedTypes = await showBackupTypeSelectModal('import', types)
            return selectedTypes
          },
          async () => {
            if (!selectedTypes.includes('songlist')) return 'cancel'
            return showDataMergeModeModal('list', true)
          }
        )
        showNotify(t('settings.backup.import_success'))
      } catch (err) {
        if (isCanceledError(err)) return
        console.error(err)
        showNotify(t('settings.backup.import_failed', { err: err instanceof Error ? err.message : String(err) }))
      }
    },
    [t]
  )

  const handleSelectImportFile = useCallback(async () => {
    let tempFilePath: string | null = null
    try {
      const file = (await selectFile({ mimeTypes: ['*/*'], toPath: appState.tempDataPath })) as FileType | null
      if (!file) return
      const filePath = file.data || file.path
      if (filePath.startsWith(appState.tempDataPath)) tempFilePath = filePath
      await handleImportData(filePath)
    } catch (err) {
      if (isCanceledError(err)) return
      console.error(err)
      showNotify(t('settings.backup.import_failed', { err: err instanceof Error ? err.message : String(err) }))
    } finally {
      if (tempFilePath) await unlink(tempFilePath).catch(() => {})
    }
  }, [handleImportData, t])

  return (
    <TitleContent name={t('settings.backup')}>
      <View style={styles.content}>
        <Button min onPress={handleExportData}>
          {t('settings.backup.export')}
        </Button>
        <Button min onPress={handleSelectImportFile}>
          {t('settings.backup.import')}
        </Button>
      </View>
    </TitleContent>
  )
})

Backup.displayName = 'Backup'

export default Backup

const useStyles = createStyleHook({
  content: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
})
