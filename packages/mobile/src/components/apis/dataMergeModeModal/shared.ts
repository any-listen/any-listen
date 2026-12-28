export type DataMergeMode = AnyListen.List.MergeMode | AnyListen.Dislike.MergeMode
export type DataMergeSyncType = 'list' | 'dislike'
export type DataMergeOverwriteMode = Extract<AnyListen.List.MergeMode, 'overwrite_local_remote' | 'overwrite_remote_local'>

export interface DataMergeModeModalProps {
  syncType: DataMergeSyncType
  hideRemoteOverwriteOption?: boolean
  /** 选择处理方式后立即调用 */
  onSelect: (mode: DataMergeMode) => void
  /** 关闭动画结束后调用 */
  onClose: () => void
}
