import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import CheckboxItem from '@/components/material/form/CheckboxItem'
import InputItem from '@/components/material/form/InputItem'
import RadioGroup from '@/components/material/form/RadioGroup'
import RadioItem from '@/components/material/form/RadioItem'
import { useI18n } from '@/i18n'
import { useSettingValue } from '@/viewModules/setting/reactive'
import { updateSetting } from '@/viewModules/setting/store/action'

import type {
  SettingBoolean,
  SettingCommonItem,
  SettingEnumItem,
  SettingInput,
  SettingListItem,
  SettingNumber,
  SettingRadio,
} from './settings'

type TranslateFn = ReturnType<typeof useI18n>

const commitSetting = (field: keyof AnyListen.AppSettingMobile, value: boolean | string | number) => {
  void updateSetting({ [field]: value })
}

interface RadioOptionProps {
  name: string
  value: string | number
  checked: boolean
  disabled?: boolean
  onSelect: (value: string | number) => void
}

const RadioOption = memo(({ name, value, checked, disabled, onSelect }: RadioOptionProps) => {
  return <RadioItem name={name} value={value} checked={checked} disabled={disabled} onSelect={onSelect} />
})

RadioOption.displayName = 'SettingRadioOption'

const BooleanSetting = memo(({ item, t }: { item: SettingBoolean; t: TranslateFn }) => {
  const settingValue = useSettingValue(item.field)

  const handleChange = useCallback(
    (checked: boolean) => {
      if (item.onUpdate) item.onUpdate(checked)
      else commitSetting(item.field, checked)
      item.onChanged?.(checked)
    },
    [item]
  )

  return (
    <CheckboxItem
      name={t(item.name)}
      desc={item.description ? t(item.description) : undefined}
      checked={settingValue === true}
      onChange={handleChange}
    />
  )
})

BooleanSetting.displayName = 'BooleanSettingItem'

const InputSetting = memo(({ item, t }: { item: SettingInput; t: TranslateFn }) => {
  const settingValue = useSettingValue(item.field)
  const value = typeof settingValue === 'string' ? settingValue : ''

  const handleChange = useCallback(
    (nextValue: string) => {
      const value = nextValue.trim()
      if (item.onUpdate) item.onUpdate(value)
      else commitSetting(item.field, value)
      item.onChanged?.(value)
    },
    [item]
  )

  return (
    <InputItem
      name={t(item.name)}
      desc={item.description ? t(item.description) : undefined}
      placeholder={item.placeholder ? t(item.placeholder) : undefined}
      value={value}
      textarea={item.multiline}
      keyboardType={item.keyboardType}
      onChange={handleChange}
    />
  )
})

InputSetting.displayName = 'InputSettingItem'

const NumberSetting = memo(({ item, t }: { item: SettingNumber; t: TranslateFn }) => {
  const settingValue = useSettingValue(item.field)
  const value = typeof settingValue === 'number' ? String(settingValue) : ''

  const handleBeforeChange = useCallback(
    (raw: string) => {
      const text = raw.trim()
      const num = Number(text)
      if (!text || !Number.isFinite(num)) return value
      let next = num
      if (item.min != null && next < item.min) next = item.min
      if (item.max != null && next > item.max) next = item.max
      return String(next)
    },
    [item.max, item.min, value]
  )

  const handleChange = useCallback(
    (raw: string) => {
      const text = raw.trim()
      const num = Number(text)
      if (!text || !Number.isFinite(num)) return
      if (item.onUpdate) item.onUpdate(num)
      else commitSetting(item.field, num)
      item.onChanged?.(num)
    },
    [item]
  )

  return (
    <InputItem
      name={t(item.name)}
      desc={item.description ? t(item.description) : undefined}
      value={value}
      keyboardType="numeric"
      onBeforeChange={handleBeforeChange}
      onChange={handleChange}
    />
  )
})

NumberSetting.displayName = 'NumberSettingItem'

const RadioSetting = memo(({ item, t }: { item: SettingRadio; t: TranslateFn }) => {
  const settingValue = useSettingValue(item.field)
  const [enumList, setEnumList] = useState<SettingEnumItem[]>(() => item.enum ?? [])

  useEffect(() => {
    if (item.enum || !item.asyncEnum) return
    let mounted = true
    void item
      .asyncEnum()
      .then((list) => {
        if (mounted) setEnumList(list)
      })
      .catch((error: unknown) => {
        console.error(error)
      })
    return () => {
      mounted = false
    }
  }, [item])

  const handleSelect = useCallback(
    (value: string | number) => {
      if (item.onUpdate) item.onUpdate(value)
      else commitSetting(item.field, value)
      item.onChanged?.(value)
    },
    [item]
  )

  const selected = String(settingValue ?? '')
  const options = useMemo(
    () =>
      enumList.map((entry) => ({
        value: entry.value,
        name: entry.label ?? (entry.name != null ? t(entry.name) : String(entry.value)),
        disabled: entry.disabled,
      })),
    [enumList, t]
  )

  return (
    <RadioGroup name={t(item.name)} desc={item.description ? t(item.description) : undefined}>
      {options.map((option) => (
        <RadioOption
          key={String(option.value)}
          name={option.name}
          value={option.value}
          checked={selected === String(option.value)}
          disabled={option.disabled}
          onSelect={handleSelect}
        />
      ))}
    </RadioGroup>
  )
})

RadioSetting.displayName = 'RadioSettingItem'

const SettingCommonItemView = memo(({ item, t }: { item: SettingCommonItem; t: TranslateFn }) => {
  switch (item.type) {
    case 'boolean':
      return <BooleanSetting item={item} t={t} />
    case 'input':
      return <InputSetting item={item} t={t} />
    case 'number':
      return <NumberSetting item={item} t={t} />
    case 'radio':
      return <RadioSetting item={item} t={t} />
  }
})

SettingCommonItemView.displayName = 'SettingCommonItem'

interface SettingItemProps {
  item: SettingListItem
  t: TranslateFn
}

const SettingItem = memo(({ item, t }: SettingItemProps) => {
  const styles = useStyles()

  if (item.type === 'component') {
    const Component = item.component
    return (
      <View style={styles.item}>
        <Component />
      </View>
    )
  }

  return (
    <View style={styles.item}>
      <SettingCommonItemView item={item} t={t} />
    </View>
  )
})

SettingItem.displayName = 'SettingItem'

export default SettingItem

const useStyles = createStyleHook({
  item: {
    paddingHorizontal: 4,
    paddingBottom: 10,
  },
})
