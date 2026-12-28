import { memo, useCallback, useMemo, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import BottomSheet from '@/components/base/BottomSheet'
import Button from '@/components/base/Button'
import CheckboxItem from '@/components/material/form/CheckboxItem'
import { useI18n } from '@/i18n'

import type { BackupTypeSelectModalProps } from './shared'

const DEFAULT_TYPES: AnyListen.BackupType[] = ['songlist', 'settings']
const noop = () => {}

const BackupTypeSelectModal = memo(({ mode, availableTypes, onConfirm, onClose }: BackupTypeSelectModalProps) => {
  const styles = useStyles()
  const t = useI18n()
  const types = useMemo(() => (availableTypes?.length ? availableTypes : DEFAULT_TYPES), [availableTypes])
  const [visible, setVisible] = useState(true)
  const [selectedTypes, setSelectedTypes] = useState<AnyListen.BackupType[]>(() =>
    types.includes('songlist') ? ['songlist'] : []
  )

  const handleVisibleChange = useCallback((nextVisible: boolean) => {
    if (nextVisible) return
    setVisible(false)
  }, [])

  const handleSonglistChange = useCallback((checked: boolean) => {
    setSelectedTypes((prev) => {
      if (checked) return prev.includes('songlist') ? prev : [...prev, 'songlist']
      return prev.filter((type) => type !== 'songlist')
    })
  }, [])

  const handleConfirm = useCallback(() => {
    if (!selectedTypes.length) return
    onConfirm([...selectedTypes])
    setVisible(false)
  }, [onConfirm, selectedTypes])

  const handleCancel = useCallback(() => {
    setVisible(false)
  }, [])

  const title = t(mode === 'export' ? 'settings.backup.export_type_title' : 'settings.backup.import_type_title')
  const disabledConfirm = !selectedTypes.length

  return (
    <BottomSheet
      visible={visible}
      title={title}
      closeBtn={false}
      bgClose={false}
      onVisibleChange={handleVisibleChange}
      onAfterLeave={onClose}
      contentStyle={styles.content}
      footer={
        <View style={styles.footer}>
          <Button onPress={handleCancel}>{t('btn_cancel')}</Button>
          <Button disabled={disabledConfirm} onPress={handleConfirm}>
            {t('btn_confirm')}
          </Button>
        </View>
      }
    >
      <View style={styles.typeList}>
        {types.includes('songlist') ? (
          <CheckboxItem
            id="backup_type_songlist"
            name={t('settings.backup.list')}
            checked={selectedTypes.includes('songlist')}
            onChange={handleSonglistChange}
          />
        ) : null}
        {types.includes('settings') ? (
          <CheckboxItem
            id="backup_type_settings"
            name={t('setting')}
            desc={t('settings.backup.setting_disabled_tip')}
            checked={false}
            disabled
            onChange={noop}
          />
        ) : null}
      </View>
    </BottomSheet>
  )
})

BackupTypeSelectModal.displayName = 'BackupTypeSelectModal'

export default BackupTypeSelectModal

const useStyles = createStyleHook({
  content: {
    paddingHorizontal: 15,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 10,
  },
  typeList: {
    gap: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 15,
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
})
