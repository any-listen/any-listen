/* eslint-disable @typescript-eslint/naming-convention */
import { hostContext } from '@/host/state'
import { generateId } from '@/utils'

import { logcat } from './logcat'

type TIMEOUT_TYPE = 0 | 1
const timeouts = new Map<string, [TIMEOUT_TYPE, callback: (...args: unknown[]) => void, args: unknown[]]>()

const createTimeout = <TArgs extends unknown[]>(
  type: TIMEOUT_TYPE,
  callback: (...args: TArgs) => void,
  ms: number,
  args: TArgs
) => {
  if (typeof callback !== 'function') throw new Error('callback required a function')
  if (typeof ms !== 'number') throw new Error('timeout required a number')
  if (timeouts.size > 1000) throw new Error('max timeout reached')
  ms = Math.max(ms, 0)
  if (ms > 0x7fffffff) ms = 0x7fffffff
  const id = generateId()
  timeouts.set(id, [
    type,
    // @ts-expect-error
    (...args: TArgs) => {
      callback(...args)
    },
    args,
  ])
  hostContext.utils.timer.set_timeout(id, type, ms)
  return id
}
const clearTimeout = (id: string) => {
  const tagret = timeouts.get(id)
  if (!tagret) return
  timeouts.delete(id)
  hostContext.utils.timer.clear_timeout(id)
}
export const set_timeout = <TArgs extends unknown[]>(callback: (...args: TArgs) => void, ms = 0, ...args: TArgs) => {
  return createTimeout(0, callback, ms, args)
}

export const clear_timeout = clearTimeout

export const set_interval = <TArgs extends unknown[]>(callback: (...args: TArgs) => void, ms = 0, ...args: TArgs) => {
  return createTimeout(1, callback, ms, args)
}

export const clear_interval = clearTimeout

export const initTimeout = () => {
  hostContext.utils.timer.ontrigger_timeout((id: string) => {
    const tagret = timeouts.get(id)
    if (!tagret) return
    try {
      tagret[1](...tagret[2])
    } catch (error) {
      console.error(error)
    }
    if (tagret[0] == 0) timeouts.delete(id)
  })
}

export const console = {
  log(...args: unknown[]) {
    logcat.info(...args)
  },
  debug(...args: unknown[]) {
    logcat.debug(...args)
  },
  info(...args: unknown[]) {
    logcat.info(...args)
  },
  warn(...args: unknown[]) {
    logcat.warn(...args)
  },
  error(...args: unknown[]) {
    logcat.error(...args)
  },
}
