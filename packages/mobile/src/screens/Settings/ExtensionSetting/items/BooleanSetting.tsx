import { useCallback } from 'react'

import CheckboxItem from '@/components/material/form/CheckboxItem'

import { resolveSettingItemTitle, type UpdateSettingHandler } from '../settingItemConfig'

export interface BooleanSettingProps {
  extId: string
  item: AnyListen.Extension.FormValue<AnyListen.Extension.FormBoolean>
  onUpdate: UpdateSettingHandler
}

export default function BooleanSetting({ extId, item, onUpdate }: BooleanSettingProps) {
  const { name, desc } = resolveSettingItemTitle(extId, item)
  const { field } = item
  const handleChange = useCallback(
    (value: boolean) => {
      onUpdate({ [field]: value })
    },
    [field, onUpdate]
  )

  return <CheckboxItem name={name} desc={desc} checked={item.value ?? item.default ?? false} onChange={handleChange} />
}
