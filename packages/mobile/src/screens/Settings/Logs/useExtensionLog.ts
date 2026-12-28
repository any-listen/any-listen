import { logFormat } from '@any-listen/common/tools'
import { useCallback, useEffect, useRef, useState } from 'react'

import { clearExtensionLogs, getExtensionLastLogs } from '@/modules/extension'
import { extI18n } from '@/viewModules/extension/i18n'
import { extensionEvent } from '@/viewModules/extension/store/event'

import { LogBuffer } from './logBuffer'
import type { ExtensionLogItem } from './shared'

interface PendingLogEntry {
  name: string
  chunks: string[]
}

export const useExtensionLog = (active: boolean) => {
  const [items, setItems] = useState<ExtensionLogItem[]>([])
  const [logsMap, setLogsMap] = useState<Record<string, string>>({})
  const [activeId, setActiveId] = useState('')
  const buffersRef = useRef(new Map<string, LogBuffer>())
  const pendingRef = useRef(new Map<string, PendingLogEntry>())
  const itemIdsRef = useRef(new Set<string>())
  const frameRef = useRef<number | null>(null)

  const cancelPending = useCallback(() => {
    if (frameRef.current != null) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
    pendingRef.current.clear()
  }, [])

  const flushPending = useCallback(() => {
    frameRef.current = null
    if (!pendingRef.current.size) return
    const pending = pendingRef.current
    pendingRef.current = new Map()

    const nextLogs: Record<string, string> = {}
    const additions: ExtensionLogItem[] = []
    for (const [id, entry] of pending) {
      let buffer = buffersRef.current.get(id)
      if (!buffer) {
        buffer = new LogBuffer()
        buffersRef.current.set(id, buffer)
      }
      buffer.append(entry.chunks.join(''))
      nextLogs[id] = buffer.value
      if (!itemIdsRef.current.has(id)) {
        itemIdsRef.current.add(id)
        additions.push({ id, name: entry.name })
      }
    }

    setLogsMap((prev) => ({ ...prev, ...nextLogs }))
    if (additions.length) setItems((prev) => [...prev, ...additions])
  }, [])

  useEffect(() => {
    if (!active) return
    let mounted = true
    void getExtensionLastLogs()
      .then((list) => {
        if (!mounted) return
        const buffers = new Map<string, LogBuffer>()
        const nextItems: ExtensionLogItem[] = []
        const nextLogs: Record<string, string> = {}
        for (const log of list) {
          const buffer = new LogBuffer(log.logs)
          buffers.set(log.id, buffer)
          nextItems.push({ id: log.id, name: extI18n.t(log.id, log.name) })
          nextLogs[log.id] = buffer.value
        }
        buffersRef.current = buffers
        pendingRef.current.clear()
        itemIdsRef.current = new Set(nextItems.map((item) => item.id))
        setItems(nextItems)
        setLogsMap(nextLogs)
        setActiveId((prev) => (prev && nextItems.some((item) => item.id === prev) ? prev : (nextItems[0]?.id ?? '')))
      })
      .catch((error: unknown) => {
        console.error(error)
      })
    return () => {
      mounted = false
    }
  }, [active])

  useEffect(() => {
    if (!active) return
    const unsub = extensionEvent.on('logOutput', (log) => {
      let entry = pendingRef.current.get(log.id)
      if (!entry) {
        entry = { name: extI18n.t(log.id, log.name), chunks: [] }
        pendingRef.current.set(log.id, entry)
      }
      entry.chunks.push(`${logFormat(log)}\n`)
      if (frameRef.current != null) return
      frameRef.current = requestAnimationFrame(flushPending)
    })
    return () => {
      unsub()
      cancelPending()
    }
  }, [active, cancelPending, flushPending])

  const content = activeId ? (logsMap[activeId] ?? '') : ''

  const clear = useCallback(async () => {
    const id = activeId
    if (!id) return
    pendingRef.current.delete(id)
    const buffer = buffersRef.current.get(id)
    if (buffer) buffer.set('')
    setLogsMap((prev) => ({ ...prev, [id]: '' }))
    try {
      await clearExtensionLogs(id)
    } catch (error) {
      console.error(error)
    }
  }, [activeId])

  return {
    items,
    activeId,
    setActiveId,
    content,
    clear,
  }
}
