import { memo, useCallback, useMemo, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import BottomSheet from '@/components/base/BottomSheet'
import Button from '@/components/base/Button'
import Input from '@/components/base/Input'
import Selection, { type SelectionOption } from '@/components/base/Selection'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { extI18n } from '@/viewModules/extension/i18n'
import { useExtensionI18nVersion } from '@/viewModules/extension/reactive'
import type { OnlineSource } from '@/viewModules/resource/online/shared'

interface OpenListModalProps {
  visible: boolean
  sources: readonly OnlineSource[]
  defaultSourceId?: string
  onVisibleChange: (visible: boolean) => void
  onConfirm: (params: { id: string; sid: string }) => void
}

const OpenListModal = memo(({ visible, sources, defaultSourceId, onVisibleChange, onConfirm }: OpenListModalProps) => {
  const styles = useStyles()
  const t = useI18n()
  const i18nVersion = useExtensionI18nVersion()
  const [text, setText] = useState('')
  const [selectedSourceId, setSelectedSourceId] = useState(() => defaultSourceId ?? (sources.length ? sources[0].sId : ''))

  const sourceOptions = useMemo<Array<SelectionOption<string>>>(
    () =>
      sources.map((source) => ({
        value: source.sId,
        label: extI18n.t(source.extensionId, source.name),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 扩展文案更新后需要重建来源选项
    [i18nVersion, sources]
  )

  const handleCancel = useCallback(() => {
    onVisibleChange(false)
  }, [onVisibleChange])

  const handleSubmit = useCallback(() => {
    const id = text.trim()
    const sid = selectedSourceId || defaultSourceId
    if (!id || !sid) return
    onConfirm({ id, sid })
    onVisibleChange(false)
  }, [defaultSourceId, onConfirm, onVisibleChange, selectedSourceId, text])

  const canSubmit = text.trim().length > 0 && !!(selectedSourceId || defaultSourceId)

  const footer = useMemo(
    () => (
      <View style={styles.footer}>
        <Button style={styles.button} onPress={handleCancel}>
          {t('btn_cancel')}
        </Button>
        <Button style={styles.button} disabled={!canSubmit} onPress={handleSubmit}>
          {t('online.songlist.open_list.confirm')}
        </Button>
      </View>
    ),
    [canSubmit, handleCancel, handleSubmit, styles.button, styles.footer, t]
  )

  return (
    <BottomSheet
      visible={visible}
      title={t('online.songlist.open_list.title')}
      maxHeightRatio={0.55}
      footer={footer}
      onVisibleChange={onVisibleChange}
    >
      <View style={styles.content}>
        {sources.length ? <Selection value={selectedSourceId} list={sourceOptions} onChange={setSelectedSourceId} /> : null}
        <Input
          autofocus
          trim
          value={text}
          placeholder={t('online.songlist.open_list.placeholder')}
          onChangeText={setText}
          onsubmit={handleSubmit}
        />
        <Text size={12} colorKey="--color-font-label">
          {t('online.songlist.open_list.tip_1')}
        </Text>
      </View>
    </BottomSheet>
  )
})

OpenListModal.displayName = 'OnlineOpenListModal'

export default OpenListModal

const useStyles = createStyleHook({
  content: {
    paddingHorizontal: 15,
    paddingTop: 12,
    gap: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 15,
  },
  button: {
    minWidth: 70,
  },
})
