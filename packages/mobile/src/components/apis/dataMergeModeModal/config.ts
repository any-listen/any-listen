import type { Message } from '@/i18n'

import type { DataMergeMode, DataMergeOverwriteMode, DataMergeSyncType } from './shared'

interface DataMergeTipConfig {
  titleKey: keyof Message
  descKey: keyof Message
}

const TITLE_KEY_MAP: Record<DataMergeSyncType, keyof Message> = {
  list: 'sync.list_title',
  dislike: 'sync.dislike_title',
}

const TIP_CONFIG_MAP: Record<DataMergeSyncType, readonly DataMergeTipConfig[]> = {
  list: [
    { titleKey: 'sync.merge_tip', descKey: 'sync.list_merge_tip_desc' },
    { titleKey: 'sync.overwrite_tip', descKey: 'sync.list_overwrite_tip_desc' },
    { titleKey: 'sync.other_tip', descKey: 'sync.list_other_tip_desc' },
  ],
  dislike: [
    { titleKey: 'sync.merge_tip', descKey: 'sync.dislike_merge_tip_desc' },
    { titleKey: 'sync.overwrite_tip', descKey: 'sync.dislike_overwrite_tip_desc' },
    { titleKey: 'sync.other_tip', descKey: 'sync.dislike_other_tip_desc' },
  ],
}

export const getDataMergeTitleKey = (syncType: DataMergeSyncType): keyof Message => TITLE_KEY_MAP[syncType]

export const getDataMergeTips = (syncType: DataMergeSyncType): readonly DataMergeTipConfig[] => TIP_CONFIG_MAP[syncType]

export const resolveOverwriteMode = (
  mode: DataMergeOverwriteMode,
  syncType: DataMergeSyncType,
  isOverwrite: boolean
): DataMergeMode => {
  if (syncType !== 'list' || !isOverwrite) return mode
  // 勾选「完全覆盖」时，列表覆盖模式追加 _full 后缀
  return `${mode}_full`
}
