import { useCallback, useRef, useState } from 'react'

import { resolveOverwriteMode } from '../config'
import type { DataMergeMode, DataMergeOverwriteMode, DataMergeSyncType } from '../shared'

export interface UseDataMergeModeModalOptions {
  syncType: DataMergeSyncType
  onSelect: (mode: DataMergeMode) => void
}

export const useDataMergeModeModal = ({ syncType, onSelect }: UseDataMergeModeModalOptions) => {
  const [visible, setVisible] = useState(true)
  const selectedRef = useRef(false)

  const handleVisibleChange = useCallback((nextVisible: boolean) => {
    if (!nextVisible) setVisible(false)
  }, [])

  const selectMode = useCallback(
    (mode: DataMergeMode) => {
      if (selectedRef.current) return
      selectedRef.current = true
      onSelect(mode)
      setVisible(false)
    },
    [onSelect]
  )

  const selectOverwriteMode = useCallback(
    (mode: DataMergeOverwriteMode, isOverwrite: boolean) => {
      selectMode(resolveOverwriteMode(mode, syncType, isOverwrite))
    },
    [selectMode, syncType]
  )

  return { visible, selectMode, selectOverwriteMode, handleVisibleChange }
}
