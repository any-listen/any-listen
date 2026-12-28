import { useCallback, useMemo } from 'react'

import SelectionItem from '@/components/material/form/SelectionItem'

import { resolveSelectionOptions, resolveSettingItemTitle, type UpdateSettingHandler } from '../settingItemConfig'

export interface SelectionSettingProps {
  extId: string
  item: AnyListen.Extension.FormValue<AnyListen.Extension.FormSelection>
  onUpdate: UpdateSettingHandler
}

export default function SelectionSetting({ extId, item, onUpdate }: SelectionSettingProps) {
  const { name, desc } = resolveSettingItemTitle(extId, item)
  const { enum: enumList, enumName, field } = item
  const value = item.value ?? item.default ?? ''

  const options = useMemo(() => resolveSelectionOptions(extId, enumList, enumName), [enumList, enumName, extId])
  const handleChange = useCallback(
    (nextValue: string) => {
      onUpdate({ [field]: nextValue })
    },
    [field, onUpdate]
  )

  return <SelectionItem name={name} desc={desc} value={value} list={options} onChange={handleChange} />
}
