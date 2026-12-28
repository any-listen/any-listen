import { memo, type ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'

import TitleContent from './TitleContent'

export interface RadioGroupProps {
  name?: string
  desc?: string
  style?: StyleProp<ViewStyle>
  children?: ReactNode
}

const RadioGroup = memo(({ name, desc, style, children }: RadioGroupProps) => {
  const styles = useStyles()

  return (
    <TitleContent name={name} desc={desc} style={style}>
      <View style={styles.group}>{children}</View>
    </TitleContent>
  )
})

RadioGroup.displayName = 'RadioGroup'

export default RadioGroup

const useStyles = createStyleHook({
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 24,
    rowGap: 10,
    marginTop: 6,
    marginBottom: 6,
  },
})
