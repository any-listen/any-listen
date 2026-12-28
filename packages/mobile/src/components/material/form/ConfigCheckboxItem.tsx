import { memo, useCallback } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Button from '@/components/base/Button'
import CheckBox from '@/components/base/CheckBox'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'

import TitleContent from './TitleContent'

export interface ConfigCheckboxEnumItem {
  value: string
  name: string
  description?: string
}

export interface ConfigCheckboxCommand {
  command: string
  name: string
}

export interface ConfigCheckboxItemProps {
  name: string
  desc?: string
  multiple?: boolean
  enumList: readonly ConfigCheckboxEnumItem[]
  value?: string | readonly string[]
  max?: number
  removeable?: boolean
  actionCommands?: readonly ConfigCheckboxCommand[]
  onChange: (value: string, checked: boolean) => void
  onRemove?: (value: string) => void
  onCommand?: (command: string) => void
  style?: StyleProp<ViewStyle>
}

interface RowProps {
  item: ConfigCheckboxEnumItem
  checked: boolean
  disabled: boolean
  removeable: boolean
  onChange: (value: string, checked: boolean) => void
  onRemove?: (value: string) => void
}

const Row = memo(({ item, checked, disabled, removeable, onChange, onRemove }: RowProps) => {
  const styles = useStyles()
  const t = useI18n()

  const handleChange = useCallback(
    (nextChecked: boolean) => {
      onChange(item.value, nextChecked)
    },
    [item.value, onChange]
  )

  const handleRemove = useCallback(() => {
    onRemove?.(item.value)
  }, [item.value, onRemove])

  return (
    <View style={styles.entry}>
      <View style={styles.entryRow}>
        <View style={styles.entryContent}>
          <CheckBox label={item.name} check={checked} disabled={disabled} onChange={handleChange} />
        </View>
        {removeable && onRemove ? (
          <Button min onPress={handleRemove}>
            {t('btn_remove')}
          </Button>
        ) : null}
      </View>
      {item.description ? (
        <Text style={styles.entryDesc} size={12} colorKey="--color-font-label">
          {item.description}
        </Text>
      ) : null}
    </View>
  )
})

Row.displayName = 'ConfigCheckboxRow'

const ConfigCheckboxItem = memo(
  ({
    name,
    desc,
    multiple = false,
    enumList,
    value,
    max,
    removeable = false,
    actionCommands,
    onChange,
    onRemove,
    onCommand,
    style,
  }: ConfigCheckboxItemProps) => {
    const styles = useStyles()

    const checkedValues = Array.isArray(value) ? value : value ? [value] : []
    const maxReached = max != null && multiple && checkedValues.length >= max

    return (
      <TitleContent name={name} desc={desc} style={style}>
        <View style={styles.list}>
          {enumList.map((entry) => {
            const checked = checkedValues.includes(entry.value)
            return (
              <Row
                key={entry.value}
                item={entry}
                checked={checked}
                disabled={!checked && maxReached}
                removeable={removeable}
                onChange={onChange}
                onRemove={onRemove}
              />
            )
          })}
          {actionCommands?.length ? (
            <View style={styles.actions}>
              {actionCommands.map((cmd) => (
                <Button
                  key={cmd.command}
                  min
                  onPress={() => {
                    onCommand?.(cmd.command)
                  }}
                >
                  {cmd.name}
                </Button>
              ))}
            </View>
          ) : null}
        </View>
      </TitleContent>
    )
  }
)

ConfigCheckboxItem.displayName = 'ConfigCheckboxItem'

export default ConfigCheckboxItem

const useStyles = createStyleHook({
  list: {
    gap: 2,
  },
  entry: {
    marginBottom: 4,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  entryContent: {
    flex: 1,
    minWidth: 0,
  },
  entryDesc: {
    marginTop: 2,
    marginLeft: 28,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
})
