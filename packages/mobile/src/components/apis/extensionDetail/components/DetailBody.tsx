import { memo } from 'react'
import { ScrollView, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Loading from '@/components/base/Loading'

import type { DetailTabId, ExtensionDetailData } from '../shared'
import Contributes from './Contributes'
import Readme from './Readme'

export interface DetailBodyProps {
  ext: ExtensionDetailData
  tab: DetailTabId
  loading: boolean
  error: boolean
  errorMessage: string
  onReload: () => void
}

const DetailBody = memo(({ ext, tab, loading, error, errorMessage, onReload }: DetailBodyProps) => {
  const styles = useStyles()

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.body}>
        {tab === 'readme' ? <Readme ext={ext} /> : <Contributes ext={ext} />}
        <Loading loading={loading} error={error} errorMessage={errorMessage} onreload={onReload} />
      </View>
    </ScrollView>
  )
})

DetailBody.displayName = 'ExtensionDetailBody'

export default DetailBody

const useStyles = createStyleHook({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 15,
  },
  body: {
    position: 'relative',
    minHeight: 160,
  },
})
