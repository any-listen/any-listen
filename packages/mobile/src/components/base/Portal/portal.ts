import type { ReactElement } from 'react'
import { useSyncExternalStore } from 'react'

import SimpleSingleEvent from '@/shared/lib/SimpleSingleEvent'

export interface PortalItem {
  id: number
  render: () => ReactElement | null
}

let portals: PortalItem[] = []
let nextPortalId = 0
const portalEvent = new SimpleSingleEvent<[]>()

const subscribePortals = (callback: () => void) => portalEvent.on(callback)
const getPortals = () => portals

export const usePortals = () => {
  return useSyncExternalStore(subscribePortals, getPortals)
}

export const removePortal = (id: number) => {
  const nextPortals = portals.filter((portal) => portal.id !== id)
  if (nextPortals.length === portals.length) return
  portals = nextPortals
  portalEvent.emit()
}

/**
 * 通过全局 Portal 显示内容，返回关闭方法
 * @param render 渲染函数，接收关闭回调
 */
export const showPortal = (render: (close: () => void) => ReactElement | null) => {
  const id = ++nextPortalId
  const close = () => {
    removePortal(id)
  }
  const portal: PortalItem = {
    id,
    render: () => render(close),
  }
  portals = [...portals, portal]
  portalEvent.emit()
  return close
}
