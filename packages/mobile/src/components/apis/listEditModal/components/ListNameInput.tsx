import Input from '@/components/base/Input'
import { useI18n } from '@/i18n'

export interface ListNameInputProps {
  value: string
  onChange: (value: string) => void
}

const ListNameInput = ({ value, onChange }: ListNameInputProps) => {
  const t = useI18n()

  return <Input placeholder={t('edit_list_modal__form_list_name')} value={value} onChangeText={onChange} />
}

ListNameInput.displayName = 'ListNameInput'

export default ListNameInput
