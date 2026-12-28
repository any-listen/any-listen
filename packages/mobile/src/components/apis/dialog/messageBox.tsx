import { CANCELED_ERROR_MSG } from '@any-listen/common/constants'

import { hideNotify, showNotify } from '@/components/apis/notify'
import { showPortal } from '@/components/base/Portal'
import { i18n } from '@/i18n'

import Dialog, { type DialogHandle } from './App'

const buildDefaultButtons = () => {
  return [{ text: i18n.t('btn_ok') }]
}

const activeMessageBoxes = new Map<string, () => void>()
const activeNotifyBoxes = new Map<string, () => void>()

export const showMessageBox = async (
  extId: string,
  key: string,
  options: AnyListen.IPCCommon.MessageDialogOptions
): Promise<number> => {
  const buttons = options.buttons ?? buildDefaultButtons()
  return new Promise<number>((resolve, reject) => {
    let settled = false
    let portalClose: (() => void) | null = null
    const dialogRef: { current: DialogHandle | null } = { current: null }
    const release = () => {
      activeMessageBoxes.delete(key)
    }
    const settleResolve = (result: number) => {
      if (settled) return
      settled = true
      release()
      resolve(result)
    }
    const settleReject = (error: Error, hide: boolean) => {
      if (settled) return
      settled = true
      release()
      reject(error)
      if (!hide) return
      if (dialogRef.current) {
        dialogRef.current.hide()
      } else {
        portalClose?.()
        portalClose = null
      }
    }
    activeMessageBoxes.set(key, () => {
      settleReject(new Error(CANCELED_ERROR_MSG), true)
    })
    portalClose = showPortal((close) => (
      <Dialog
        ref={dialogRef}
        extId={extId}
        buttons={buttons}
        title={options.title}
        message={options.detail}
        select={options.textSelect}
        onSelect={settleResolve}
        onCancel={() => {
          settleReject(new Error(CANCELED_ERROR_MSG), false)
        }}
        onAfterLeave={() => {
          portalClose = null
          close()
        }}
      />
    ))
  })
}

export const showNotifyBox = async (
  extId: string,
  key: string,
  options: AnyListen.IPCCommon.MessageDialogOptions
): Promise<number> => {
  const detail = options.detail
  if (!detail) return Promise.resolve(0)
  return new Promise<number>((resolve) => {
    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      activeNotifyBoxes.delete(key)
      resolve(0)
    }
    const id = showNotify(detail, {
      extId,
      selectable: options.textSelect,
      onClose: finish,
    })
    if (!id) {
      finish()
      return
    }
    activeNotifyBoxes.set(key, () => {
      hideNotify(id)
    })
  })
}

export const closeMessageBox = (key?: string) => {
  for (const [activeKey, cancel] of activeMessageBoxes) {
    if (key != null && activeKey !== key) continue
    cancel()
  }
  for (const [activeKey, hide] of activeNotifyBoxes) {
    if (key != null && activeKey !== key) continue
    hide()
  }
}
