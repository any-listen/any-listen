import { CANCELED_ERROR_MSG } from '@any-listen/common/constants'

import { showPortal } from '@/components/base/Portal'
import { i18n } from '@/i18n'

import Dialog from './App'

export { closeMessageBox, showMessageBox, showNotifyBox } from './messageBox'

export const showConfirmModal = async (
  title: string,
  message: string,
  buttons: readonly AnyListen.IPCCommon.MessageButton[],
  select = false
) => {
  return new Promise<number>((resolve, reject) => {
    let settled = false
    const settle = (callback: () => void) => {
      if (settled) return
      settled = true
      callback()
    }
    showPortal((close) => (
      <Dialog
        buttons={buttons}
        title={title}
        message={message}
        select={select}
        onSelect={(index) => {
          settle(() => resolve(index))
        }}
        onCancel={() => {
          settle(() => reject(new Error(CANCELED_ERROR_MSG)))
        }}
        onAfterLeave={close}
      />
    ))
  })
}

export const showSimpleConfirmModal = async (
  message: string,
  options: { cancelBtn?: string; confirmBtn?: string; selectText?: boolean; title?: string } = {}
) => {
  const buttons = [options.cancelBtn ?? i18n.t('btn_cancel'), options.confirmBtn ?? i18n.t('btn_confirm')] as const
  const result = await showConfirmModal(
    options.title ?? '',
    message,
    buttons.map((text) => ({ text })),
    options.selectText
  ).catch(() => 0)
  return result === 1
}

export const showSimpleModal = async (
  message: string,
  options: { confirmBtn?: string; selectText?: boolean; title?: string } = {}
) => {
  const buttons = [options.confirmBtn ?? i18n.t('btn_confirm')] as const
  const result = await showConfirmModal(
    options.title ?? '',
    message,
    buttons.map((text) => ({ text })),
    options.selectText
  ).catch(() => 0)
  return result === 0
}
