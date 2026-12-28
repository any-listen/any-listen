import { CANCELED_ERROR_MSG } from '@any-listen/common/constants'

import { showPortal } from '@/components/base/Portal'

import DataMergeModeModal from './App'
import type { DataMergeMode, DataMergeSyncType } from './shared'

export type { DataMergeMode, DataMergeModeModalProps, DataMergeSyncType } from './shared'

export const showDataMergeModeModal = async <T extends DataMergeSyncType>(
  syncType: T,
  hideRemoteOverwriteOption = false
): Promise<T extends 'list' ? AnyListen.List.MergeMode : AnyListen.Dislike.MergeMode> => {
  return new Promise<DataMergeMode>((resolve, reject) => {
    let settled = false
    let closePortal: (() => void) | null = null

    const handleSelect = (mode: DataMergeMode) => {
      if (settled) return
      settled = true
      resolve(mode)
    }

    const handleClose = () => {
      closePortal?.()
      if (settled) return
      settled = true
      reject(new Error(CANCELED_ERROR_MSG))
    }

    closePortal = showPortal((close) => {
      closePortal = close
      return (
        <DataMergeModeModal
          syncType={syncType}
          hideRemoteOverwriteOption={hideRemoteOverwriteOption}
          onSelect={handleSelect}
          onClose={handleClose}
        />
      )
    })
  }) as Promise<T extends 'list' ? AnyListen.List.MergeMode : AnyListen.Dislike.MergeMode>
}
