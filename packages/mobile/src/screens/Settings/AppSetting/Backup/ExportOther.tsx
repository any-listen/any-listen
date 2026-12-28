import { memo, useCallback } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { showSimpleConfirmModal } from '@/components/apis/dialog'
import { showNotify } from '@/components/apis/notify'
import Button from '@/components/base/Button'
import TitleContent from '@/components/material/form/TitleContent'
import { i18n, useI18n } from '@/i18n'
import { exportData } from '@/modules/backup'
import { joinFilePath, selectManagedFolder, type FileType } from '@/shared/nativeModules/fileSystem'

const exportPlayListToOtherFormat = async (savePath: string, isMerge: boolean, type: 'txt' | 'csv') => {
  try {
    const types: AnyListen.BackupType[] = type === 'txt' ? [isMerge ? 'txt_all' : 'txt'] : [isMerge ? 'csv_all' : 'csv']
    await exportData(savePath, types)
    showNotify(i18n.t('settings.backup.export_success'))
  } catch (err) {
    console.error(err)
    showNotify(i18n.t('settings.backup.export_failed', { err: err instanceof Error ? err.message : String(err) }))
  }
}

const handleExport = async (defaultFileName: string, type: 'txt' | 'csv') => {
  const confirm = await showSimpleConfirmModal(i18n.t('settings.backup.export_text_confirm'), {
    cancelBtn: i18n.t('cancel_button_text'),
    confirmBtn: i18n.t('confirm_button_text'),
  })
  try {
    const folder = (await selectManagedFolder()) as FileType | null
    if (!folder) return
    if (confirm) {
      await exportPlayListToOtherFormat(joinFilePath(folder.path, defaultFileName), true, type)
    } else {
      await exportPlayListToOtherFormat(folder.path, false, type)
    }
  } catch (err) {
    console.error(err)
    showNotify(i18n.t('settings.backup.export_failed', { err: err instanceof Error ? err.message : String(err) }))
  }
}

const ExportOther = memo(() => {
  const styles = useStyles()
  const t = useI18n()

  const handleExportPlayListToText = useCallback(async () => {
    await handleExport('any-listen_list_all.txt', 'txt')
  }, [])

  const handleExportPlayListToCsv = useCallback(async () => {
    await handleExport('any-listen_list_all.csv', 'csv')
  }, [])

  return (
    <TitleContent name={t('settings.backup.export_other')} desc={t('settings.backup.export_other_desc')}>
      <View style={styles.content}>
        <Button min onPress={handleExportPlayListToText}>
          {t('settings.backup.text')}
        </Button>
        <Button min onPress={handleExportPlayListToCsv}>
          {t('settings.backup.csv')}
        </Button>
      </View>
    </TitleContent>
  )
})

ExportOther.displayName = 'ExportOther'

export default ExportOther

const useStyles = createStyleHook({
  content: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
})
