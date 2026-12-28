import { i18n } from '@/i18n'

export interface ListEditFormHandle {
  submit: () => Promise<void>
}

export const isListNameValid = (name: string) => {
  const trimmedName = name.trim()
  return trimmedName.length > 0 && trimmedName.length <= 30
}

export const validateListName = (name: string) => {
  if (!isListNameValid(name)) throw new Error(i18n.t('edit_list_modal__form_err_name'))
}
