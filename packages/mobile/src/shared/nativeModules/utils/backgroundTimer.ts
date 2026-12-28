import { NativeEventEmitter } from 'react-native'

import Utils from './NativeUtils'

const callbacks = new Map<string, { callback: () => void; repeat: boolean }>()

callbacks.clear()
Utils.clearAllTimers()

const timerEmitter = new NativeEventEmitter()
timerEmitter.addListener('UtilsBackgroundTimer', (...args: readonly unknown[]) => {
  const event = args[0] as { id?: unknown } | undefined
  if (typeof event?.id !== 'string') return
  const timer = callbacks.get(event.id)
  if (!timer) return
  if (!timer.repeat) callbacks.delete(event.id)
  try {
    timer.callback()
  } finally {
    if (timer.repeat) Utils.acknowledge(event.id)
  }
})

const normalizeDelay = (delay: number, repeating: boolean) => {
  if (!Number.isFinite(delay)) return repeating ? 1 : 0
  const normalized = Math.min(2_147_483_647, Math.max(0, Math.floor(delay)))
  return repeating ? Math.max(1, normalized) : normalized
}

export const setBackgroundTimeout = (callback: () => void, delay: number): string => {
  const id = Utils.createTimer(normalizeDelay(delay, false), false)
  callbacks.set(id, { callback, repeat: false })
  return id
}

export const clearBackgroundTimeout = (id: string) => {
  callbacks.delete(id)
  Utils.clearTimer(id)
}

export const setBackgroundInterval = (callback: () => void, delay: number): string => {
  const id = Utils.createTimer(normalizeDelay(delay, true), true)
  callbacks.set(id, { callback, repeat: true })
  return id
}

export const clearBackgroundInterval = (id: string) => {
  callbacks.delete(id)
  Utils.clearTimer(id)
}

export const clearAllBackgroundTimers = () => {
  callbacks.clear()
  Utils.clearAllTimers()
}
