import type { ReactElement } from 'react'

import { appEvent, appState } from '@/app'
import { showPortal } from '@/components/base/Portal'

import MyListGuide from './MyListGuide'
import PlayerBarGuide from './PlayerBarGuide'
import type { NoviceGuideType } from './shared'
import { finishNoviceGuide, requestStartNoviceGuide } from './store'

export { resetNoviceGuide } from './store'

const waitForAppInited = async () => {
  if (appState.inited) return
  await new Promise<void>((resolve) => {
    appEvent.once('inited', () => {
      resolve()
    })
  })
}

const showGuide = async (type: NoviceGuideType, render: (onClose: () => void) => ReactElement) => {
  await waitForAppInited()
  if (!(await requestStartNoviceGuide(type))) return false
  let closed = false
  let closePortal: (() => void) | null = null
  const handleClose = () => {
    if (closed) return
    closed = true
    closePortal?.()
    finishNoviceGuide(type)
  }
  closePortal = showPortal(() => render(handleClose))
  return true
}

/**
 * 显示我的列表新手引导（未引导过时）
 */
export const showMyListGuide = async () => {
  return showGuide('myList', (onClose) => <MyListGuide side={appState.appSetting['list.drawerSide']} onClose={onClose} />)
}

/**
 * 显示播放栏新手引导（未引导过时）
 */
export const showPlayerBarGuide = async () => {
  return showGuide('playerBar', (onClose) => <PlayerBarGuide onClose={onClose} />)
}
