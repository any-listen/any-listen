import { memo, useCallback, useMemo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import RefreshIcon from '@/assets/svgs/refresh.svg'
import Button from '@/components/base/Button'
import Selection, { type SelectionOption } from '@/components/base/Selection'
import { useI18n } from '@/i18n'
import { extI18n } from '@/viewModules/extension/i18n'
import { useExtensionI18nVersion } from '@/viewModules/extension/reactive'

export interface MusicCommentHeaderProps {
  source: AnyListen.IPCResource.SourceItem | null
  sources: AnyListen.IPCResource.SourceItem[]
  onSourceChange: (source: AnyListen.IPCResource.SourceItem) => void
  onRefresh: () => void
}

const MusicCommentHeader = memo(({ source, sources, onSourceChange, onRefresh }: MusicCommentHeaderProps) => {
  const styles = useStyles()
  const t = useI18n()
  const i18nVersion = useExtensionI18nVersion()

  const options = useMemo<Array<SelectionOption<string>>>(
    () =>
      sources.map((item) => ({
        label: extI18n.t(item.extensionId, item.name),
        value: item.sId,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- i18nVersion 变化时需重建扩展来源文案
    [i18nVersion, sources]
  )

  const handleChange = useCallback(
    (value: string) => {
      const target = sources.find((item) => item.sId === value)
      if (target) onSourceChange(target)
    },
    [onSourceChange, sources]
  )

  return (
    <View style={styles.header}>
      <View style={styles.select}>
        {sources.length ? <Selection value={source?.sId ?? ''} list={options} onChange={handleChange} /> : null}
      </View>
      <Button
        icon={RefreshIcon}
        min
        link
        hitSlop={8}
        accessibilityLabel={t('music_comment.refresh')}
        style={styles.refreshBtn}
        onPress={onRefresh}
      />
    </View>
  )
})

MusicCommentHeader.displayName = 'MusicCommentHeader'

export default MusicCommentHeader

const useStyles = createStyleHook({
  header: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 5,
  },
  select: {
    flex: 1,
    minWidth: 0,
  },
  refreshBtn: {
    padding: 6,
  },
})
