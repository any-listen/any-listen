import { useCallback, useMemo } from 'react'

import ConfigCheckboxItem from '@/components/material/form/ConfigCheckboxItem'
import { executeCommand } from '@/viewModules/command/actions'

import {
  resolveConfigCheckboxCommands,
  resolveConfigCheckboxEnumList,
  resolveSettingItemTitle,
  type ConfigCheckboxValueItem,
  type UpdateSettingHandler,
} from '../settingItemConfig'

export interface ConfigCheckboxSettingProps {
  extId: string
  item: ConfigCheckboxValueItem
  onUpdate: UpdateSettingHandler
}

const handleCommand = (command: string) => {
  void executeCommand(command)
}

export default function ConfigCheckboxSetting({ extId, item, onUpdate }: ConfigCheckboxSettingProps) {
  const { name, desc } = resolveSettingItemTitle(extId, item)
  const isMultiple = item.type === 'configCheckboxMultiple'
  const currentValue = item.value
  const { enumConfigFiled, enum: itemEnumList, field } = item

  const enumList = useMemo(() => resolveConfigCheckboxEnumList(itemEnumList), [itemEnumList])
  const actionCommands = useMemo(
    () => resolveConfigCheckboxCommands(extId, item.actionCommands, item.actionCommandNames),
    [extId, item.actionCommandNames, item.actionCommands]
  )

  const handleChange = useCallback(
    (value: string, checked: boolean) => {
      if (isMultiple) {
        const values = Array.isArray(currentValue) ? currentValue : []
        const nextValues = checked ? (values.includes(value) ? values : [...values, value]) : values.filter((v) => v !== value)
        onUpdate({ [field]: nextValues })
      } else {
        onUpdate({ [field]: checked ? value : '' })
      }
    },
    [currentValue, field, isMultiple, onUpdate]
  )

  const handleRemove = useCallback(
    (value: string) => {
      const config: Record<string, unknown> = {
        [enumConfigFiled]: itemEnumList.filter((v) => v.value !== value).map((v) => v.raw),
      }
      if (isMultiple) {
        const values = Array.isArray(currentValue) ? currentValue : []
        if (values.includes(value)) config[field] = values.filter((v) => v !== value)
      } else if (currentValue === value) {
        config[field] = ''
      }
      onUpdate(config)
    },
    [currentValue, enumConfigFiled, field, isMultiple, itemEnumList, onUpdate]
  )

  return (
    <ConfigCheckboxItem
      name={name}
      desc={desc}
      multiple={isMultiple}
      enumList={enumList}
      value={currentValue}
      max={item.type === 'configCheckboxMultiple' ? item.max : undefined}
      removeable={item.removeable}
      actionCommands={actionCommands}
      onChange={handleChange}
      onRemove={item.removeable ? handleRemove : undefined}
      onCommand={handleCommand}
    />
  )
}
