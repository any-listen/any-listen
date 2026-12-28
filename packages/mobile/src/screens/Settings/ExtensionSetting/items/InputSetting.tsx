import { useCallback } from 'react'

import InputItem from '@/components/material/form/InputItem'

import { resolveSettingItemTitle, type UpdateSettingHandler } from '../settingItemConfig'

export interface InputSettingProps {
  extId: string
  item: AnyListen.Extension.FormValue<AnyListen.Extension.FormInput>
  onUpdate: UpdateSettingHandler
}

export default function InputSetting({ extId, item, onUpdate }: InputSettingProps) {
  const { name, desc } = resolveSettingItemTitle(extId, item)
  const { field } = item
  const handleChange = useCallback(
    (value: string) => {
      onUpdate({ [field]: value.trim() })
    },
    [field, onUpdate]
  )

  return (
    <InputItem
      name={name}
      desc={desc}
      textarea={item.textarea}
      value={item.value ?? item.default ?? ''}
      onChange={handleChange}
    />
  )
}
