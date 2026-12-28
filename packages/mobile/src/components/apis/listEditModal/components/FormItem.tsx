import type { ReactNode } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'

export interface FormItemProps {
  label?: string
  right?: ReactNode
  children?: ReactNode
}

const FormItem = ({ label, right, children }: FormItemProps) => {
  const styles = useStyles()

  return (
    <View style={styles.container}>
      {label ? (
        <Text style={styles.label} size={13}>
          {label}
        </Text>
      ) : null}
      {children ? <View style={styles.content}>{children}</View> : null}
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  )
}

export default FormItem

const useStyles = createStyleHook({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    flexShrink: 0,
    width: '22%',
    paddingRight: 6,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  right: {
    flexShrink: 0,
    marginLeft: 6,
  },
})
