export type BackupTypeSelectMode = 'export' | 'import'

export interface BackupTypeSelectModalProps {
  mode: BackupTypeSelectMode
  availableTypes?: AnyListen.BackupType[]
  onConfirm: (types: AnyListen.BackupType[]) => void
  onClose: () => void
}
