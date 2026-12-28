import { memo, useCallback } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'

import RemoteFormItem from './FormItem'

export interface ProviderFormProps {
  list: AnyListen.Extension.FormValueItem[]
  meta: AnyListen.List.UserListInfoByRemoteMeta
  onChange: (field: string, value: unknown) => void
}

interface ProviderFormItemProps {
  item: AnyListen.Extension.FormValueItem
  value: unknown
  onChange: (field: string, value: unknown) => void
}

const ProviderFormItem = memo(({ item, value, onChange }: ProviderFormItemProps) => {
  const handleChange = useCallback(
    (nextValue: unknown) => {
      onChange(item.field, nextValue)
    },
    [item.field, onChange]
  )

  return <RemoteFormItem item={item} value={value} onChange={handleChange} />
})

ProviderFormItem.displayName = 'ProviderFormItem'

const ProviderForm = memo(({ list, meta, onChange }: ProviderFormProps) => {
  const styles = useStyles()

  return (
    <View style={styles.list}>
      {list.map((item) => (
        <ProviderFormItem key={item.field} item={item} value={meta[item.field]} onChange={onChange} />
      ))}
    </View>
  )
})

ProviderForm.displayName = 'ProviderForm'

export default ProviderForm

const useStyles = createStyleHook({
  list: {
    gap: 4,
    paddingBottom: 6,
  },
})
