export interface NotifyShowOptions {
  /** 自动关闭时长（秒），0 表示不自动关闭 */
  duration?: number
  /** 扩展ID，用于显示扩展名称 */
  extId?: string
  /** 是否允许选中文本 */
  selectable?: boolean
  /** 关闭后的回调 */
  onClose?: () => void
}

export interface NotifyItem {
  id: string
  message: string
  duration: number
  extId: string
  selectable: boolean
  /** 是否正在执行关闭动画 */
  closing: boolean
  onClose?: () => void
}

export const MAX_VISIBLE_NOTIFY_ITEMS = 3
export const MAX_NOTIFY_MESSAGE_LENGTH = 2000
