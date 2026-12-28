import { memo, useCallback } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Radio from '@/components/base/Radio'
import { useI18n } from '@/i18n'

import { LIST_TYPES } from '../config'

export interface ListTypeSelectProps {
  value: AnyListen.List.UserListType
  disabled: boolean
  onChange: (value: AnyListen.List.UserListType) => void
}

const ListTypeSelect = memo(({ value, disabled, onChange }: ListTypeSelectProps) => {
  const styles = useStyles()
  const t = useI18n()

  // Radio 内部会忽略已选中/禁用项的点击，这里不再依赖 value，保持回调稳定避免所有选项重渲染
  const handleSelect = useCallback(
    (nextValue: string | number) => {
      onChange(nextValue as AnyListen.List.UserListType)
    },
    [onChange]
  )

  return (
    <View style={styles.container}>
      {LIST_TYPES.map((type) => (
        <Radio
          key={type}
          value={type}
          disabled={disabled || type === 'online'}
          label={t(`edit_list_modal__list_${type}`)}
          checked={value === type}
          onSelect={handleSelect}
        />
      ))}
    </View>
  )
})

ListTypeSelect.displayName = 'ListTypeSelect'

export default ListTypeSelect

const useStyles = createStyleHook({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 15,
    paddingBottom: 6,
  },
})
