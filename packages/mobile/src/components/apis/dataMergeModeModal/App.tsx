import { createStyleHook } from '@/app/hooks'
import BottomSheet from '@/components/base/BottomSheet'
import { useI18n } from '@/i18n'

import DataMergeModeActions from './Actions'
import { getDataMergeTitleKey } from './config'
import { useDataMergeModeModal } from './hooks/useDataMergeModeModal'
import type { DataMergeModeModalProps } from './shared'
import DataMergeModeTips from './Tips'

const DataMergeModeModal = ({ syncType, hideRemoteOverwriteOption, onSelect, onClose }: DataMergeModeModalProps) => {
  const styles = useStyles()
  const t = useI18n()
  const { visible, selectMode, selectOverwriteMode, handleVisibleChange } = useDataMergeModeModal({ syncType, onSelect })

  return (
    <BottomSheet
      visible={visible}
      title={t(getDataMergeTitleKey(syncType))}
      closeBtn={false}
      bgClose={false}
      keyClose={false}
      onVisibleChange={handleVisibleChange}
      onAfterLeave={onClose}
      contentStyle={styles.content}
    >
      <DataMergeModeActions
        syncType={syncType}
        hideRemoteOverwriteOption={hideRemoteOverwriteOption}
        onSelectMode={selectMode}
        onSelectOverwriteMode={selectOverwriteMode}
      />
      <DataMergeModeTips syncType={syncType} />
    </BottomSheet>
  )
}

DataMergeModeModal.displayName = 'DataMergeModeModal'

export default DataMergeModeModal

const useStyles = createStyleHook({
  content: {
    gap: 10,
    paddingTop: 8,
    paddingBottom: 12,
    paddingHorizontal: 15,
  },
})
