import { generateIdSimple } from '@any-listen/common/common'
import { useSyncExternalStore } from 'react'

import { MAX_NOTIFY_MESSAGE_LENGTH, MAX_VISIBLE_NOTIFY_ITEMS, type NotifyItem, type NotifyShowOptions } from './shared'

let items: NotifyItem[] = []
const queue: NotifyItem[] = []
const listeners = new Set<() => void>()

const publish = (nextItems: NotifyItem[]) => {
  items = nextItems
  for (const listener of listeners) listener()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getItems = () => items
export const useNotifyItems = () => useSyncExternalStore(subscribe, getItems)

/**
 * 显示通知
 * @param message 消息内容
 * @param options 配置项
 * @returns 通知 ID，消息为空时返回 null
 */
export const showNotify = (message: string, options: NotifyShowOptions = {}): string | null => {
  if (!message) return null
  const { duration = 5, extId = '', selectable = false, onClose } = options
  const item: NotifyItem = {
    id: generateIdSimple(),
    message: message.length > MAX_NOTIFY_MESSAGE_LENGTH ? `${message.substring(0, MAX_NOTIFY_MESSAGE_LENGTH)}...` : message,
    duration,
    extId,
    selectable,
    closing: false,
    onClose,
  }
  if (items.length >= MAX_VISIBLE_NOTIFY_ITEMS) {
    queue.push(item)
  } else {
    publish([...items, item])
  }
  return item.id
}

const markClosing = (item: NotifyItem): NotifyItem => (item.closing ? item : { ...item, closing: true })

/**
 * 隐藏通知
 * @param id 指定通知 ID，不传则隐藏全部
 */
export const hideNotify = (id?: string) => {
  if (!items.length) {
    queue.length = 0
    return
  }
  if (id == null) {
    queue.length = 0
    const nextItems = items.map(markClosing)
    if (nextItems.every((item, index) => item === items[index])) return
    publish(nextItems)
    return
  }
  const index = items.findIndex((item) => item.id === id)
  if (index > -1) {
    if (items[index].closing) return
    const nextItems = [...items]
    nextItems[index] = markClosing(nextItems[index])
    publish(nextItems)
    return
  }
  // 队列中的通知直接移除，不执行关闭动画
  const queueIndex = queue.findIndex((item) => item.id === id)
  if (queueIndex > -1) queue.splice(queueIndex, 1)
}

/**
 * 移除已结束退出动画的通知，并显示队列中的下一条
 * @internal
 */
export const finishNotify = (id: string) => {
  const index = items.findIndex((item) => item.id === id)
  if (index < 0) return
  const item = items[index]
  const nextItems = items.filter((i) => i.id !== id)
  const nextItem = queue.shift()
  if (nextItem) nextItems.push(nextItem)
  publish(nextItems)
  item.onClose?.()
}
