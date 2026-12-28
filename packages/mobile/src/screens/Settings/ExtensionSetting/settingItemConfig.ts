import type { ConfigCheckboxCommand, ConfigCheckboxEnumItem } from '@/components/material/form/ConfigCheckboxItem'
import { extI18n } from '@/viewModules/extension/i18n'

export type UpdateSettingHandler = (config: Record<string, unknown>) => void

export type ConfigCheckboxValueItem = AnyListen.Extension.FormConfigValue<
  AnyListen.Extension.FormConfigCheckbox | AnyListen.Extension.FormConfigCheckboxMultiple
>

export const resolveSettingItemTitle = (extId: string, item: { name: string; description: string }) => ({
  name: extI18n.t(extId, item.name),
  desc: item.description ? extI18n.t(extId, item.description) : undefined,
})

export const resolveSelectionOptions = (extId: string, enumList: readonly string[], enumName: readonly string[]) =>
  enumList.map((entry, index) => ({
    label: extI18n.t(extId, enumName[index] ?? entry),
    value: entry,
  }))

export const resolveConfigCheckboxEnumList = (enumList: readonly AnyListen.Extension.ConfigEnum[]): ConfigCheckboxEnumItem[] =>
  enumList.map((entry) => ({
    value: entry.value,
    name: entry.name,
    description: entry.description,
  }))

export const resolveConfigCheckboxCommands = (
  extId: string,
  actionCommands?: readonly string[],
  actionCommandNames?: readonly string[]
): ConfigCheckboxCommand[] | undefined =>
  actionCommands?.map((command, index) => ({
    command: `${extId}:${command}`,
    name: actionCommandNames?.[index] ? extI18n.t(extId, actionCommandNames[index]) : command,
  }))
