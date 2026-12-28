import { memo, useCallback, useMemo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Radio from '@/components/base/Radio'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { extI18n } from '@/viewModules/extension/i18n'

export interface SourceSelectProps {
  providers: readonly AnyListen.Extension.ListProviderResource[]
  value: AnyListen.Extension.ListProviderResource | null
  disabled?: boolean
  onChange: (value: AnyListen.Extension.ListProviderResource | null) => void
}

const SourceSelect = memo(({ providers, value, disabled = false, onChange }: SourceSelectProps) => {
  const styles = useStyles()
  const t = useI18n()

  const list = useMemo(
    () =>
      providers.map((p) => ({
        value: `${p.extensionId}_${p.id}`,
        name: extI18n.t(p.extensionId, p.name),
        provider: p,
      })),
    [providers]
  )

  const handleSelect = useCallback(
    (nextValue: string | number) => {
      const target = list.find((item) => item.value === nextValue)
      if (!target) return
      onChange(target.provider)
    },
    [list, onChange]
  )

  return (
    <View style={styles.container}>
      <Text size={14}>{t('edit_list_modal.remote_list.form_source')}</Text>
      <View style={styles.list}>
        {list.map((item) => (
          <Radio
            key={item.value}
            value={item.value}
            disabled={disabled}
            label={item.name}
            checked={value?.extensionId === item.provider.extensionId && value.id === item.provider.id}
            onSelect={handleSelect}
          />
        ))}
      </View>
    </View>
  )
})

SourceSelect.displayName = 'SourceSelect'

export default SourceSelect

const useStyles = createStyleHook({
  container: {
    gap: 3,
  },
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
})
