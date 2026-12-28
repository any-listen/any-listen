import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import BottomSheet from '@/components/base/BottomSheet'
import Button from '@/components/base/Button'
import { useI18n } from '@/i18n'

import ListEditForm from './components/ListEditForm'
import ListTypeSelect from './components/ListTypeSelect'
import { useListEditModal } from './hooks/useListEditModal'

export interface ListEditModalProps {
  isEdit: boolean
  targetId?: string
  targetInfo: AnyListen.List.UserListInfo | null
  onClose: () => void
}

const ListEditModal = memo(({ isEdit, targetId, targetInfo, onClose }: ListEditModalProps) => {
  const styles = useStyles()
  const t = useI18n()
  const { visible, listType, setListType, formRef, handleVisibleChange, handleConfirm } = useListEditModal({
    isEdit,
    targetInfo,
  })

  const title = isEdit ? t('edit_list_modal__edit_title') : t('edit_list_modal__new_title')

  return (
    <BottomSheet
      visible={visible}
      title={title}
      bgClose={false}
      maxHeightRatio={0.84}
      onVisibleChange={handleVisibleChange}
      onAfterLeave={onClose}
      contentStyle={styles.content}
    >
      <View style={styles.main}>
        <ListTypeSelect value={listType} disabled={isEdit} onChange={setListType} />
        <ListEditForm ref={formRef} listType={listType} targetId={targetId} targetInfo={targetInfo} />
        <View style={styles.footer}>
          <Button style={styles.confirmBtn} onPress={handleConfirm}>
            {t('btn_confirm')}
          </Button>
        </View>
      </View>
    </BottomSheet>
  )
})

ListEditModal.displayName = 'ListEditModal'

export default ListEditModal

const useStyles = createStyleHook({
  content: {
    paddingHorizontal: 15,
    paddingBottom: 12,
  },
  main: {
    gap: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  confirmBtn: {
    minWidth: 70,
  },
})
