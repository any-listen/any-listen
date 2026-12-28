import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'

import { getDataMergeTips } from './config'
import type { DataMergeSyncType } from './shared'

export interface DataMergeModeTipsProps {
  syncType: DataMergeSyncType
}

const DataMergeModeTips = ({ syncType }: DataMergeModeTipsProps) => {
  const styles = useStyles()
  const t = useI18n()

  return (
    <View style={styles.tips}>
      {getDataMergeTips(syncType).map(({ titleKey, descKey }) => (
        <View key={titleKey} style={styles.tipGroup}>
          <Text style={styles.tipTitle} size={12}>
            {t(titleKey)}
          </Text>
          <Text style={styles.tip} size={12}>
            {t(descKey)}
          </Text>
        </View>
      ))}
    </View>
  )
}

DataMergeModeTips.displayName = 'DataMergeModeTips'

export default DataMergeModeTips

const useStyles = createStyleHook({
  tips: {
    gap: 5,
  },
  tipGroup: {
    flexDirection: 'row',
  },
  tipTitle: {
    marginRight: 5,
    fontWeight: 'bold',
  },
  tip: {
    flex: 1,
  },
})
