import { CANCELED_ERROR_MSG } from '@any-listen/common/constants'

import { showPortal } from '@/components/base/Portal'

import BackupTypeSelectModal from './App'
import type { BackupTypeSelectMode } from './shared'

export type { BackupTypeSelectMode, BackupTypeSelectModalProps } from './shared'

export const showBackupTypeSelectModal = async (
  mode: BackupTypeSelectMode = 'export',
  availableTypes?: AnyListen.BackupType[]
): Promise<AnyListen.BackupType[]> => {
  return new Promise<AnyListen.BackupType[]>((resolve, reject) => {
    let settled = false
    let closePortal: (() => void) | null = null

    const handleConfirm = (types: AnyListen.BackupType[]) => {
      if (settled) return
      settled = true
      resolve(types)
    }

    const handleClose = () => {
      closePortal?.()
      if (settled) return
      settled = true
      reject(new Error(CANCELED_ERROR_MSG))
    }

    closePortal = showPortal((close) => {
      closePortal = close
      return <BackupTypeSelectModal mode={mode} availableTypes={availableTypes} onConfirm={handleConfirm} onClose={handleClose} />
    })
  })
}
