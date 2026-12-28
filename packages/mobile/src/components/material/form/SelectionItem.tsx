import type { StyleProp, ViewStyle } from 'react-native'

import Selection, { type SelectionOption } from '@/components/base/Selection'

import TitleContent from './TitleContent'

export interface SelectionItemProps<T extends string | number = string | number> {
  name: string
  desc?: string
  value: T
  list: ReadonlyArray<SelectionOption<T>>
  onChange: (value: T) => void
  style?: StyleProp<ViewStyle>
}

export default function SelectionItem<T extends string | number = string | number>({
  name,
  desc,
  value,
  list,
  onChange,
  style,
}: SelectionItemProps<T>) {
  return (
    <TitleContent name={name} desc={desc} style={style}>
      <Selection value={value} list={list} onChange={onChange} title={name} />
    </TitleContent>
  )
}
