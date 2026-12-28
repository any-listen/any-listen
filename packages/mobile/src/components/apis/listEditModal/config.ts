import type { Message } from '@/i18n'

export const LIST_TYPES: readonly AnyListen.List.UserListType[] = ['general', 'local', 'remote', 'online']

export type LocalMetaFlag = 'includeSubDir' | 'enabledRemove' | 'lazzyParseMeta' | 'usePolling' | 'ignorePermissionErrors'

export interface LocalMetaCheckboxConfig {
  field: LocalMetaFlag
  nameKey: keyof Message
  descKey: keyof Message
}

export const LOCAL_META_CHECKBOX_CONFIG: readonly LocalMetaCheckboxConfig[] = [
  {
    field: 'includeSubDir',
    nameKey: 'edit_list_modal.local_list_form.path_include_sub_dir',
    descKey: 'edit_list_modal.local_list_form.path_include_sub_dir_tip',
  },
  {
    field: 'enabledRemove',
    nameKey: 'edit_list_modal.local_list_form.path_enabled_remove',
    descKey: 'edit_list_modal.local_list_form.path_enabled_remove_tip',
  },
  {
    field: 'lazzyParseMeta',
    nameKey: 'edit_list_modal.lazzy_parse_meta',
    descKey: 'edit_list_modal.lazzy_parse_meta_tip',
  },
  {
    field: 'usePolling',
    nameKey: 'edit_list_modal.local_list_form.use_polling',
    descKey: 'edit_list_modal.local_list_form.use_polling_tip',
  },
  {
    field: 'ignorePermissionErrors',
    nameKey: 'edit_list_modal.local_list_form.ignore_permission_errors',
    descKey: 'edit_list_modal.local_list_form.ignore_permission_errors_tip',
  },
]
