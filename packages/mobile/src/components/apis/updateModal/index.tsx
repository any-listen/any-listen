import { memo, useCallback } from 'react'

import { showPortal } from '@/components/base/Portal'

import UpdateModal from './App'

let isShowModal = false

interface UpdateModalHostProps {
  close: () => void
}

const UpdateModalHost = memo(({ close }: UpdateModalHostProps) => {
  const handleClose = useCallback(() => {
    isShowModal = false
    close()
  }, [close])

  return <UpdateModal onClose={handleClose} />
})

UpdateModalHost.displayName = 'UpdateModalHost'

export const showUpdateModal = () => {
  if (isShowModal) return
  isShowModal = true
  showPortal((close) => <UpdateModalHost close={close} />)
}
