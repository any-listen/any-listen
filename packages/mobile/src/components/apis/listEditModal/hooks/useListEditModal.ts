import { useCallback, useRef, useState } from 'react'

import { showNotify } from '@/components/apis/notify'
import { i18n } from '@/i18n'

import type { ListEditFormHandle } from '../shared'

export interface UseListEditModalParams {
  isEdit: boolean
  targetInfo: AnyListen.List.UserListInfo | null
}

export const useListEditModal = ({ isEdit, targetInfo }: UseListEditModalParams) => {
  const [visible, setVisible] = useState(true)
  const [listType, setListType] = useState<AnyListen.List.UserListType>(targetInfo?.type ?? 'general')
  const formRef = useRef<ListEditFormHandle>(null)

  const handleVisibleChange = useCallback((nextVisible: boolean) => {
    if (!nextVisible) setVisible(false)
  }, [])

  const handleConfirm = useCallback(async () => {
    try {
      await formRef.current?.submit()
    } catch (e) {
      console.error(e)
      const msg = e instanceof Error ? e.message : String(e)
      showNotify(i18n.t(isEdit ? 'edit_list_modal__edit_failed' : 'edit_list_modal__create_failed', { err: msg }))
      return
    }
    setVisible(false)
  }, [isEdit])

  return { visible, listType, setListType, formRef, handleVisibleChange, handleConfirm }
}
