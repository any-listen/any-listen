import type { ReactNode } from 'react'

export type DrawerSide = 'left' | 'right'

export interface DrawerHandle {
  /** 打开抽屉 */
  open: () => void
  /** 关闭抽屉 */
  close: () => void
  /** 切换抽屉开关状态 */
  toggle: () => void
  /** 当前是否处于打开状态 */
  isOpen: () => boolean
}

export interface DrawerProps {
  /** 抽屉方向，默认左侧 */
  side?: DrawerSide
  /** 抽屉宽度，默认屏幕宽度的 80%（最大 340） */
  width?: number
  /** 滑动打开/关闭的触发阈值（距离，单位 dp），默认 56 */
  triggerThreshold?: number
  /** 手势起始区域宽度（从抽屉所在边缘算起），默认屏幕宽度的一半 */
  edgeSwipeWidth?: number
  /** 是否允许滑动打开，默认开启 */
  edgeSwipeEnabled?: boolean
  /** 是否允许拖动抽屉内容关闭，默认开启 */
  swipeToClose?: boolean
  /** 点击遮罩是否关闭，默认开启 */
  closeOnBackdropPress?: boolean
  /** 打开动画时长（毫秒），默认 240 */
  animationDuration?: number
  /** 遮罩最大透明度，默认 0.45 */
  backdropOpacity?: number
  /** 抽屉面板背景色，默认使用主题内容背景色 */
  backgroundColor?: string
  /** 抽屉面板内容 */
  drawerContent?: ReactNode
  /** 页面主内容 */
  children?: ReactNode
  onOpen?: () => void
  onClose?: () => void
  onOpenChange?: (open: boolean) => void
  /** 开始打开抽屉时触发（手势进入拖动显示环节即触发，无需等待确认打开） */
  onOpenStart?: () => void
  /** 抽屉关闭动画完成并隐藏后触发 */
  onCloseEnd?: () => void
}
