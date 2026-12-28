import { arrUnshift, compareVersions, dateFormat, sizeFormate } from '@any-listen/common/common'
import { DEFAULT_LANG } from '@any-listen/common/constants'
import type { Locale } from '@any-listen/i18n'
import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { showNotify } from '@/components/apis/notify'
import BottomSheet from '@/components/base/BottomSheet'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import Markdown from '@/components/common/Markdown'
import { i18n, useI18n } from '@/i18n'
import { openUrl } from '@/shared/tools'
import { useSettingValue } from '@/viewModules/setting/reactive'
import { useDownloadProgress, useIgnoreVersion, useVersionInfo } from '@/viewModules/version/reactive'
import {
  checkUpdate,
  downloadUpdate,
  ignoreFailTip,
  isIgnoreFailTip,
  restartUpdate,
  saveIgnoreVersion,
} from '@/viewModules/version/store/actions'

import { parseLangDesc, type VersionInfo } from './shared'

const RELEASE_URL = 'https://github.com/any-listen/any-listen-mobile/releases'

const getLangDesc = (ver: VersionInfo, locale: Locale) => ver.langDescs.get(locale) ?? ver.langDescs.get(DEFAULT_LANG) ?? ver.desc

interface ReleaseTimeProps {
  time?: string
}

const ReleaseTime = memo(({ time }: ReleaseTimeProps) => {
  const styles = useStyles()
  if (!time) return null
  return (
    <Text size={12} colorKey="--color-font-label" style={styles.releaseTime}>
      {` - ${time}`}
    </Text>
  )
})

ReleaseTime.displayName = 'ReleaseTime'

interface VersionLogContentProps {
  currentVersion: string
  latest: VersionInfo | null
  history: VersionInfo[]
}

const VersionLogContent = memo(({ currentVersion, latest, history }: VersionLogContentProps) => {
  const styles = useStyles()
  const t = useI18n()
  const locale = i18n.locale

  return (
    <View style={styles.content}>
      <Text size={14} style={styles.heading3}>
        {t('update_modal.current_version')}
        {currentVersion}
      </Text>
      <View style={styles.versionRow}>
        <Text size={14} style={styles.heading3}>
          {t('update_modal.latest_version')}
          {latest?.version}
        </Text>
        <ReleaseTime time={latest?.time} />
      </View>
      <Text size={14} style={styles.heading3}>
        {t('update_modal.change_log')}
      </Text>
      {latest ? (
        <View style={styles.log}>
          <Markdown content={getLangDesc(latest, locale)} />
        </View>
      ) : null}
      {history.length ? (
        <View style={styles.history}>
          <Text size={16} style={styles.historyTitle}>
            {t('update_modal.history_version')}
          </Text>
          {history.map((ver) => (
            <View key={ver.version} style={styles.historyItem}>
              <View style={styles.versionRow}>
                <Text size={14} style={styles.historyVersion}>
                  {`v${ver.version}`}
                </Text>
                <ReleaseTime time={ver.time} />
              </View>
              <View style={styles.log}>
                <Markdown content={getLangDesc(ver, locale)} />
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  )
})

VersionLogContent.displayName = 'VersionLogContent'

interface UnknownContentProps {
  currentVersion: string
  onOpenRelease: () => void
}

const UnknownContent = memo(({ currentVersion, onOpenRelease }: UnknownContentProps) => {
  const styles = useStyles()
  const t = useI18n()

  return (
    <View style={styles.content}>
      <Text size={14} style={styles.heading3}>
        {t('update_modal.current_version')}
        {currentVersion}
      </Text>
      <View style={styles.unknownDesc}>
        <Text size={14} style={styles.descLine}>
          {t('update_modal.unknown_desc_1')}
        </Text>
        <Text size={14} style={styles.descLine}>
          {t('update_modal.unknown_desc_2_1')}
          <Text size={14} colorKey="--color-primary" style={styles.link} accessibilityRole="link" onPress={onOpenRelease}>
            {` ${t('update_modal.unknown_desc_2_2')}`}
          </Text>
          {t('update_modal.unknown_desc_2_3')}
          <Text size={14} style={styles.strong}>
            {t('update_modal.unknown_desc_2_4')}
          </Text>
          {t('update_modal.unknown_desc_2_5', { ver: currentVersion })}
        </Text>
        <Text size={14} style={styles.descLine}>
          {t('update_modal.unknown_desc_3')}
        </Text>
      </View>
    </View>
  )
})

UnknownContent.displayName = 'UnknownContent'

export interface UpdateModalProps {
  onClose: () => void
}

const UpdateModal = memo(({ onClose }: UpdateModalProps) => {
  const styles = useStyles()
  const t = useI18n()
  const versionInfo = useVersionInfo()
  const downloadProgress = useDownloadProgress()
  const ignoreVersion = useIgnoreVersion()
  const allowPreRelease = useSettingValue('common.allowPreRelease')
  const [visible, setVisible] = useState(true)
  const [disabledIgnoreFailBtn, setDisabledIgnoreFailBtn] = useState(false)

  useEffect(() => {
    let cancelled = false
    void isIgnoreFailTip().then((isIgnored) => {
      if (cancelled) return
      setDisabledIgnoreFailBtn(isIgnored)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const { version, newVersion, isLatest, isUnknown, status } = versionInfo

  const [latest, history] = useMemo<[VersionInfo | null, VersionInfo[]]>(() => {
    if (!newVersion) return [null, []]
    // 远端返回的数据可能缺少 history 字段，需要容错
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    const history: VersionInfo[] = [...(newVersion.history ?? [])].map((v) => ({
      version: v.version,
      desc: v.desc,
      time: v.time,
      langDescs: new Map(),
    }))
    let latest: VersionInfo = {
      version: newVersion.version,
      desc: newVersion.desc,
      time: newVersion.time,
      langDescs: new Map(),
    }
    if (allowPreRelease && newVersion.beta?.length) {
      history.unshift({
        version: newVersion.version,
        desc: newVersion.desc,
        time: newVersion.time,
        langDescs: new Map(),
      })
      arrUnshift<VersionInfo>(
        history,
        newVersion.beta.map((v) => ({
          version: v.version,
          desc: v.desc,
          time: v.time,
          langDescs: new Map(),
        }))
      )
      latest = history.shift()!
    }
    const arr: VersionInfo[] = []
    for (const ver of history) {
      if (compareVersions(version, ver.version) < 0) {
        const v = { ...ver }
        v.time &&= dateFormat(new Date(v.time))
        arr.push(v)
      } else break
    }
    latest.time &&= dateFormat(new Date(latest.time))
    latest.langDescs = parseLangDesc(latest.desc)
    for (const ver of arr) ver.langDescs = parseLangDesc(ver.desc)
    return [latest, arr]
  }, [allowPreRelease, newVersion, version])

  const isIgnored = ignoreVersion == latest?.version

  const progress = useMemo(() => {
    if (status != 'downloading') return ''
    if (!downloadProgress) return t('update_modal.update_handing')
    return `${downloadProgress.percent.toFixed(2)}% - ${sizeFormate(downloadProgress.transferred)}/${sizeFormate(downloadProgress.total)} - ${sizeFormate(downloadProgress.bytesPerSecond)}/s`
  }, [downloadProgress, status, t])

  const handleVisibleChange = useCallback((nextVisible: boolean) => {
    if (nextVisible) return
    setVisible(false)
  }, [])

  const handleOpenRelease = useCallback(() => {
    void openUrl(RELEASE_URL)
  }, [])

  const handleCheckUpdate = useCallback(async () => {
    const hasNewVer = await checkUpdate()
    showNotify(hasNewVer ? t('update_modal.check_result_new') : t('update_modal.check_result_latest'))
  }, [t])

  const handleToggleIgnore = useCallback(async () => {
    await saveIgnoreVersion(isIgnored ? null : (latest?.version ?? null))
  }, [isIgnored, latest?.version])

  const handleHideTip = useCallback(async () => {
    setDisabledIgnoreFailBtn(true)
    await ignoreFailTip()
  }, [])

  const handleDownload = useCallback(async () => {
    await downloadUpdate()
  }, [])

  const handleRestart = useCallback(async () => {
    await restartUpdate()
  }, [])

  let title: string
  if (isLatest) title = t('update_modal.latest_title')
  else if (isUnknown) title = t('update_modal.unknown_title')
  else if (status == 'downloaded') title = t('update_modal.downloaded_title')
  else title = t('update_modal.new_ver_title')

  const content = isUnknown ? (
    <UnknownContent currentVersion={version} onOpenRelease={handleOpenRelease} />
  ) : (
    <VersionLogContent currentVersion={version} latest={latest} history={history} />
  )

  let footerContent
  if (isLatest) {
    footerContent = (
      <View style={styles.buttonRow}>
        {status == 'checking' ? (
          <Button style={styles.button} disabled>
            {t('update_modal.update_checking')}
          </Button>
        ) : (
          <Button style={styles.button} onPress={handleCheckUpdate}>
            {t('update_modal.recheck_update')}
          </Button>
        )}
      </View>
    )
  } else if (isUnknown) {
    footerContent = (
      <View style={styles.buttonRow}>
        {status == 'error' ? (
          <Button style={styles.button} onPress={handleCheckUpdate}>
            {t('update_modal.recheck_update')}
          </Button>
        ) : (
          <Button style={styles.button} disabled>
            {t('update_modal.update_checking')}
          </Button>
        )}
        <Button style={styles.button} disabled={disabledIgnoreFailBtn} onPress={handleHideTip}>
          {t('update_modal.unknown_hide_tip_btn')}
        </Button>
      </View>
    )
  } else if (status == 'downloaded') {
    footerContent = (
      <View style={styles.footerDesc}>
        <Text size={13} colorKey="--color-primary-font" style={styles.footerText}>
          {t('update_modal.downloaded_desc_1')}
        </Text>
        <View style={styles.buttonRow}>
          <Button style={styles.button} onPress={handleRestart}>
            {t('update_modal.downloaded_restart_btn')}
          </Button>
        </View>
      </View>
    )
  } else {
    footerContent = (
      <View style={styles.footerDesc}>
        <Text size={13} colorKey="--color-primary-font" style={[styles.footerText, styles.progress]}>
          {progress ? `${t('update_modal.cur_progress')}${progress}` : ''}
        </Text>
        <Text size={13} colorKey="--color-primary-font" style={styles.footerText}>
          {t('update_modal.new_ver_desc_1')}
        </Text>
        <Text size={13} colorKey="--color-primary-font" style={styles.footerText}>
          {t('update_modal.new_ver_desc_2_1')}
          <Text size={13} colorKey="--color-primary" style={styles.link} accessibilityRole="link" onPress={handleOpenRelease}>
            {` ${t('update_modal.new_ver_desc_2_2')} `}
          </Text>
          {t('update_modal.new_ver_desc_2_3')}
        </Text>
        <View style={styles.buttonRow}>
          <Button style={styles.button} onPress={handleToggleIgnore}>
            {isIgnored ? t('update_modal.ignore_ver_cancel') : t('update_modal.ignore_ver')}
          </Button>
          {status == 'downloading' ? (
            <Button style={styles.button} disabled>
              {t('update_modal.update_downloading')}
            </Button>
          ) : status == 'checking' ? (
            <Button style={styles.button} disabled>
              {t('update_modal.update_checking')}
            </Button>
          ) : (
            <Button style={styles.button} onPress={handleDownload}>
              {t('update_modal.download')}
            </Button>
          )}
        </View>
      </View>
    )
  }

  return (
    <BottomSheet
      visible={visible}
      title={title}
      maxHeightRatio={0.85}
      contentStyle={styles.scrollContent}
      footer={<View style={styles.footer}>{footerContent}</View>}
      onVisibleChange={handleVisibleChange}
      onAfterLeave={onClose}
    >
      {content}
    </BottomSheet>
  )
})

UpdateModal.displayName = 'UpdateModal'

export default UpdateModal

const useStyles = createStyleHook({
  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 2,
    paddingBottom: 12,
  },
  content: {
    gap: 4,
  },
  heading3: {
    lineHeight: 20,
    fontWeight: '600',
  },
  versionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: 4,
  },
  releaseTime: {
    fontWeight: 'normal',
  },
  log: {
    marginTop: 4,
  },
  history: {
    marginTop: 8,
  },
  historyTitle: {
    marginBottom: 6,
    fontWeight: 'bold',
    lineHeight: 22,
  },
  historyItem: {
    marginTop: 12,
  },
  historyVersion: {
    fontWeight: '700',
    lineHeight: 20,
  },
  unknownDesc: {
    gap: 8,
    marginTop: 4,
  },
  descLine: {
    lineHeight: 21,
  },
  strong: {
    fontWeight: 'bold',
  },
  link: {
    textDecorationLine: 'underline',
  },
  footer: {
    paddingHorizontal: 15,
    paddingTop: 8,
    paddingBottom: 12,
  },
  footerDesc: {
    gap: 3,
  },
  footerText: {
    lineHeight: 17,
  },
  progress: {
    minHeight: 17,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    minWidth: 100,
  },
})
