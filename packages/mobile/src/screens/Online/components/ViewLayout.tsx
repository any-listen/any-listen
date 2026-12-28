import type { ReactNode } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'

interface OnlineViewLayoutProps {
  sourceList?: ReactNode
  children: ReactNode
}

const OnlineViewLayout = ({ sourceList, children }: OnlineViewLayoutProps) => {
  const styles = useStyle()

  return (
    <View style={styles.root}>
      <View style={styles.row}>
        {sourceList}
        <View style={styles.content}>{children}</View>
      </View>
    </View>
  )
}

OnlineViewLayout.displayName = 'OnlineViewLayout'

export default OnlineViewLayout

const useStyle = createStyleHook({
  root: {
    flex: 1,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
  },
  content: {
    flex: 1,
    minWidth: 0,
    marginLeft: 8,
    marginRight: 8,
  },
})
