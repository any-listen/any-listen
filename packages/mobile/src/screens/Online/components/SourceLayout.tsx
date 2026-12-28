import { useMemo, type ReactNode } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Empty from '@/components/material/Empty'
import type { OnlineSource } from '@/viewModules/resource/online/shared'
import { selectOnlineSource } from '@/viewModules/resource/online/store/action'

import SourceList from './SourceList'
import OnlineViewLayout from './ViewLayout'

interface OnlineSourceLayoutProps {
  sources: readonly OnlineSource[]
  activeSource?: OnlineSource
  children?: ReactNode
}

const OnlineSourceLayout = ({ sources, activeSource, children }: OnlineSourceLayoutProps) => {
  const styles = useStyles()
  const sourceList = useMemo(
    () => <SourceList sources={sources} activeId={activeSource?.sId} onChange={selectOnlineSource} />,
    [activeSource?.sId, sources]
  )

  return (
    <OnlineViewLayout sourceList={sourceList}>
      {children ?? (
        <View style={styles.emptyWrap}>
          <Empty />
        </View>
      )}
    </OnlineViewLayout>
  )
}

OnlineSourceLayout.displayName = 'OnlineSourceLayout'

export default OnlineSourceLayout

const useStyles = createStyleHook({
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
