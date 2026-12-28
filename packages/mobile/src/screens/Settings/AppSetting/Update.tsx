import { dateFormat, sizeFormate } from '@any-listen/common/common'
import { memo, useCallback, useMemo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { showUpdateModal } from '@/components/apis/updateModal'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { useSettingValue } from '@/viewModules/setting/reactive'
import { useDownloadProgress, useVersionInfo } from '@/viewModules/version/reactive'

const Update = memo(() => {
  const styles = useStyles()
  const t = useI18n()
  const versionInfo = useVersionInfo()
  const progress = useDownloadProgress()
  const allowPreRelease = useSettingValue('common.allowPreRelease')

  const { version, commit, commitDate, newVersion, isLatest, isUnknown, status } = versionInfo

  const commitDateStr = useMemo(() => dateFormat(commitDate), [commitDate])

  const downloadProgress = useMemo(() => {
    if (status != 'downloading') return ''
    if (!progress?.percent) return t('settings.update.init')
    return `${progress.percent.toFixed(2)}% - ${sizeFormate(progress.transferred)}/${sizeFormate(progress.total)} - ${sizeFormate(progress.bytesPerSecond)}/s`
  }, [progress, status, t])

  const latestVersion = useMemo(() => {
    if (!newVersion) return ''
    return newVersion.beta?.length && allowPreRelease ? newVersion.beta[0].version : newVersion.version
  }, [allowPreRelease, newVersion])

  const handleShowUpdateModal = useCallback(() => {
    showUpdateModal()
  }, [])

  return (
    <View style={styles.content}>
      <View style={styles.section}>
        <Text size={13}>
          {t('settings.update.current_label')}
          {version}
        </Text>
        {commit ? (
          <Text size={13} selectable>
            {t('settings.update.commit_id')}
            {commit}
          </Text>
        ) : null}
        {commitDateStr ? (
          <Text size={13} selectable>
            {t('settings.update.commit_date')}
            {commitDateStr}
          </Text>
        ) : null}
      </View>
      <Text size={13}>
        {t('settings.update.latest_label')}
        {newVersion && latestVersion != '0.0.0' ? latestVersion : t('settings.update.unknown')}
      </Text>
      {downloadProgress ? (
        <Text size={13} style={styles.downloading}>
          {t('settings.update.downloading')}
          {'\n'}
          {t('settings.update.progress')}
          {downloadProgress}
        </Text>
      ) : null}
      {newVersion ? (
        <View style={styles.section}>
          {isLatest ? (
            <Text size={13}>{t('settings.update.latest')}</Text>
          ) : isUnknown ? (
            <Text size={13}>{t('settings.update.unknown_tip')}</Text>
          ) : status == 'downloading' ? null : (
            <Text size={13}>{t('settings.update.new_version')}</Text>
          )}
          <View style={styles.actions}>
            <Button min onPress={handleShowUpdateModal}>
              {t('settings.update.open_version_modal_btn')}
            </Button>
          </View>
        </View>
      ) : status == 'checking' ? (
        <Text size={13}>{t('settings.update.checking')}</Text>
      ) : null}
    </View>
  )
})

Update.displayName = 'Update'

export default Update

const useStyles = createStyleHook({
  content: {
    gap: 6,
    marginTop: 4,
  },
  section: {
    gap: 4,
  },
  downloading: {
    lineHeight: 19,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 2,
  },
})
