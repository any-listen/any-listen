import { memo, type ReactNode } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'

import BooleanSetting from './items/BooleanSetting'
import ConfigCheckboxSetting from './items/ConfigCheckboxSetting'
import InputSetting from './items/InputSetting'
import SelectionSetting from './items/SelectionSetting'
import type { UpdateSettingHandler } from './settingItemConfig'

export interface SettingItemProps {
  extId: string
  item: AnyListen.Extension.FormValueItem
  onUpdate: UpdateSettingHandler
}

const SettingItem = memo(({ extId, item, onUpdate }: SettingItemProps) => {
  const styles = useStyles()

  let content: ReactNode = null
  switch (item.type) {
    case 'input':
      content = <InputSetting extId={extId} item={item} onUpdate={onUpdate} />
      break
    case 'boolean':
      content = <BooleanSetting extId={extId} item={item} onUpdate={onUpdate} />
      break
    case 'selection':
      content = <SelectionSetting extId={extId} item={item} onUpdate={onUpdate} />
      break
    case 'configCheckbox':
    case 'configCheckboxMultiple':
      content = <ConfigCheckboxSetting extId={extId} item={item} onUpdate={onUpdate} />
      break
  }
  return <View style={styles.item}>{content}</View>
})

SettingItem.displayName = 'ExtensionSettingItem'

export default SettingItem

const useStyles = createStyleHook({
  item: {
    paddingHorizontal: 4,
    paddingBottom: 10,
  },
})
