import { memo, useMemo } from 'react'

import CheckboxItem from '@/components/material/form/CheckboxItem'
import InputItem from '@/components/material/form/InputItem'
import SelectionItem from '@/components/material/form/SelectionItem'

export interface RemoteFormItemProps {
  item: AnyListen.Extension.FormValueItem
  value: unknown
  onChange: (value: unknown) => void
}

const RemoteFormItem = memo(({ item, value, onChange }: RemoteFormItemProps) => {
  const currentValue = value ?? item.default
  const selectionList = useMemo(
    () =>
      item.type === 'selection'
        ? item.enum.map((n, idx) => ({
            label: item.enumName[idx] ?? n,
            value: n,
          }))
        : [],
    [item]
  )

  switch (item.type) {
    case 'input':
      return (
        <InputItem
          name={item.name}
          desc={item.description}
          textarea={item.textarea}
          value={(currentValue ?? '') as string}
          onChange={onChange}
        />
      )
    case 'boolean':
      return (
        <CheckboxItem name={item.name} desc={item.description} checked={(currentValue ?? false) as boolean} onChange={onChange} />
      )
    case 'selection':
      return (
        <SelectionItem
          name={item.name}
          desc={item.description}
          value={(currentValue ?? '') as string}
          list={selectionList}
          onChange={onChange}
        />
      )
    default:
      return null
  }
})

RemoteFormItem.displayName = 'RemoteFormItem'

export default RemoteFormItem
