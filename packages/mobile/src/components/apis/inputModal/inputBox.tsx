import { CANCELED_ERROR_MSG } from '@any-listen/common/constants'

import { showPortal } from '@/components/base/Portal'

import InputModal, { type InputModalHandle } from './App'

interface InputBoxTask {
  id: number
  key?: string
  extId: string
  options: AnyListen.IPCCommon.InputDialogOptions
  resolve: (value: string) => void
  reject: (error: Error) => void
  modalRef: { current: InputModalHandle | null }
  portalClose: (() => void) | null
  settled: boolean
}

const queue: InputBoxTask[] = []
let current: InputBoxTask | null = null
let nextId = 0

const settleTask = (task: InputBoxTask, value: string | null) => {
  if (task.settled) return
  task.settled = true
  if (value == null) {
    task.reject(new Error(CANCELED_ERROR_MSG))
  } else {
    task.resolve(value)
  }
}

const cancelTask = (task: InputBoxTask) => {
  if (task.settled) return
  settleTask(task, null)
  if (current !== task) return
  if (task.modalRef.current) {
    task.modalRef.current.hide()
    return
  }
  task.portalClose?.()
  task.portalClose = null
  current = null
  showNext()
}

const openTask = (task: InputBoxTask) => {
  current = task
  const modalRef: { current: InputModalHandle | null } = { current: null }
  task.modalRef = modalRef
  const handleConfirm = (value: string) => {
    settleTask(task, value)
  }
  const handleCancel = () => {
    settleTask(task, null)
  }
  const handleAfterLeave = () => {
    task.portalClose?.()
    task.portalClose = null
    if (current !== task) return
    current = null
    showNext()
  }
  task.portalClose = showPortal(() => (
    <InputModal
      ref={modalRef}
      options={task.options}
      extId={task.extId}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
      onAfterLeave={handleAfterLeave}
    />
  ))
}

const showNext = () => {
  if (current) return
  while (queue.length) {
    const task = queue.shift()!
    if (task.settled) continue
    openTask(task)
    return
  }
}

/**
 * 显示输入框
 * @param options 输入框配置
 * @param key 用于关闭弹窗的标识
 * @param extId 扩展ID
 */
export const showInputBox = async (
  options: AnyListen.IPCCommon.InputDialogOptions,
  key?: string,
  extId = ''
): Promise<string> => {
  return new Promise<string>((resolve, reject) => {
    const task: InputBoxTask = {
      id: ++nextId,
      key,
      extId,
      options,
      resolve,
      reject,
      modalRef: { current: null },
      portalClose: null,
      settled: false,
    }
    queue.push(task)
    showNext()
  })
}

/**
 * 取消当前输入框
 */
export const cancelInputBox = () => {
  if (current) cancelTask(current)
}

/**
 * 根据 key 关闭输入框
 * @param key 关闭标识
 */
export const closeInputBox = (key?: string) => {
  if (key == null) {
    cancelInputBox()
    return
  }
  if (current?.key === key) {
    cancelTask(current)
    return
  }
  const index = queue.findIndex((task) => task.key === key)
  if (index < 0) return
  const [task] = queue.splice(index, 1)
  settleTask(task, null)
}
