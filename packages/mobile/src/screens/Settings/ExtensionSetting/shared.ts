type ExtensionSetting = AnyListen.Extension.ExtensionSetting
type FormValueItem = AnyListen.Extension.FormValueItem

export const cloneExtensionSettingItem = (item: FormValueItem): FormValueItem => {
  if (item.type === 'configCheckbox') {
    return {
      ...item,
      enum: item.enum.map((entry) => ({ ...entry })),
    }
  }
  if (item.type === 'configCheckboxMultiple') {
    return {
      ...item,
      enum: item.enum.map((entry) => ({ ...entry })),
      value: Array.isArray(item.value) ? [...item.value] : item.value,
    }
  }
  return { ...item }
}

export const cloneExtensionSetting = (setting: ExtensionSetting): ExtensionSetting => {
  return {
    ...setting,
    settingItems: setting.settingItems.map(cloneExtensionSettingItem),
  }
}

const isSameStringArray = (a?: readonly string[], b?: readonly string[]): boolean => {
  if (a === b) return true
  if (a?.length !== b?.length) return false
  if (!a || !b) return false
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

const isSameFormValue = (a: unknown, b: unknown): boolean => {
  if (a === b) return true
  if (Array.isArray(a) && Array.isArray(b)) return isSameStringArray(a as string[], b as string[])
  return false
}

const isSameConfigEnum = (a: AnyListen.Extension.ConfigEnum, b: AnyListen.Extension.ConfigEnum): boolean =>
  a.value === b.value && a.name === b.name && a.description === b.description && a.raw === b.raw

const isSameConfigEnumList = (
  a?: readonly AnyListen.Extension.ConfigEnum[],
  b?: readonly AnyListen.Extension.ConfigEnum[]
): boolean => {
  if (a === b) return true
  if (a?.length !== b?.length) return false
  if (!a || !b) return false
  for (let i = 0; i < a.length; i++) {
    if (!isSameConfigEnum(a[i], b[i])) return false
  }
  return true
}

const isSameExtensionSettingItem = (a: FormValueItem, b: FormValueItem): boolean => {
  if (a === b) return true
  if (
    a.type !== b.type ||
    a.field !== b.field ||
    a.name !== b.name ||
    a.description !== b.description ||
    !isSameFormValue(a.default, b.default) ||
    !isSameFormValue(a.value, b.value)
  ) {
    return false
  }
  switch (a.type) {
    case 'input':
      return a.textarea === (b as typeof a).textarea
    case 'boolean':
      return true
    case 'selection': {
      const next = b as typeof a
      return isSameStringArray(a.enum, next.enum) && isSameStringArray(a.enumName, next.enumName)
    }
    case 'configCheckbox':
    case 'configCheckboxMultiple': {
      const next = b as typeof a
      if (a.type === 'configCheckboxMultiple' && next.type === 'configCheckboxMultiple' && a.max !== next.max) {
        return false
      }
      return (
        a.enumConfigFiled === next.enumConfigFiled &&
        a.enumFiled === next.enumFiled &&
        a.enumNameFiled === next.enumNameFiled &&
        a.enumDescriptionFiled === next.enumDescriptionFiled &&
        a.removeable === next.removeable &&
        isSameStringArray(a.actionCommands, next.actionCommands) &&
        isSameStringArray(a.actionCommandNames, next.actionCommandNames) &&
        isSameConfigEnumList(a.enum, next.enum)
      )
    }
  }
  return false
}

/**
 * 将最新缓存与上一次的视图数据合并：未变化的项复用原引用，让 `SettingItem` 的 `memo` 继续生效
 */
export const mergeExtensionSetting = (prev: ExtensionSetting | null | undefined, next: ExtensionSetting): ExtensionSetting => {
  if (!prev) return cloneExtensionSetting(next)
  if (prev.id !== next.id) return cloneExtensionSetting(next)

  const isMetaChanged = prev.name !== next.name || prev.internal !== next.internal
  let isItemsChanged = prev.settingItems.length !== next.settingItems.length
  const mergedItems: FormValueItem[] = new Array(next.settingItems.length)
  for (let i = 0; i < next.settingItems.length; i++) {
    const nextItem = next.settingItems[i]
    if (i < prev.settingItems.length && isSameExtensionSettingItem(prev.settingItems[i], nextItem)) {
      mergedItems[i] = prev.settingItems[i]
    } else {
      isItemsChanged = true
      mergedItems[i] = cloneExtensionSettingItem(nextItem)
    }
  }
  if (!isMetaChanged && !isItemsChanged) return prev
  return {
    ...prev,
    name: next.name,
    internal: next.internal,
    settingItems: isItemsChanged ? mergedItems : prev.settingItems,
  }
}

export const mergeExtensionSettings = (
  prev: readonly ExtensionSetting[],
  next: readonly ExtensionSetting[]
): ExtensionSetting[] => {
  const prevById = new Map(prev.map((item) => [item.id, item]))
  const merged = next.map((item) => mergeExtensionSetting(prevById.get(item.id), item))
  if (prev.length === merged.length) {
    let isSame = true
    for (let i = 0; i < merged.length; i++) {
      if (prev[i] !== merged[i]) {
        isSame = false
        break
      }
    }
    if (isSame) return prev as ExtensionSetting[]
  }
  return merged
}
