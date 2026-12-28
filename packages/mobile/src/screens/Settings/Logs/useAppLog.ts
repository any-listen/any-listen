import { useCallback, useEffect, useRef, useState } from 'react'

import { appLogEvent, logs } from '@/modules/logs'

import { LogBuffer } from './logBuffer'

const appLogTypes: AnyListen.LogType[] = ['App', 'ExtensionService', 'ProxyService', 'WebdavSync']

export const useAppLog = (active: boolean) => {
  const buffersRef = useRef(new Map<AnyListen.LogType, LogBuffer>())
  const [activeLog, setActiveLog] = useState<AnyListen.LogType>('App')
  const [content, setContent] = useState('')
  const activeLogRef = useRef(activeLog)
  const activeRef = useRef(active)
  const contentRef = useRef('')
  const frameRef = useRef<number | null>(null)

  const cancelScheduledContent = useCallback(() => {
    if (frameRef.current == null) return
    cancelAnimationFrame(frameRef.current)
    frameRef.current = null
  }, [])

  const commitContent = useCallback(
    (next: string) => {
      cancelScheduledContent()
      contentRef.current = next
      setContent(next)
    },
    [cancelScheduledContent]
  )

  useEffect(() => {
    activeLogRef.current = activeLog
    activeRef.current = active
  }, [active, activeLog])

  useEffect(() => {
    if (!active) {
      cancelScheduledContent()
      return
    }
    let mounted = true
    const buffer = buffersRef.current.get(activeLog)
    if (buffer) {
      commitContent(buffer.value)
      return
    }
    commitContent('')
    void logs[activeLog]
      .getLogs()
      .then((message) => {
        if (!mounted) return
        const nextBuffer = new LogBuffer(message)
        buffersRef.current.set(activeLog, nextBuffer)
        if (activeLogRef.current === activeLog) commitContent(nextBuffer.value)
      })
      .catch((error: unknown) => {
        console.error(error)
      })
    return () => {
      mounted = false
    }
  }, [active, activeLog, cancelScheduledContent, commitContent])

  useEffect(() => {
    return appLogEvent.on('logOutput', (type, log) => {
      let buffer = buffersRef.current.get(type)
      if (!buffer) {
        buffer = new LogBuffer()
        buffersRef.current.set(type, buffer)
      }
      buffer.append(`${log}\n`)
      if (!activeRef.current || activeLogRef.current !== type) return

      contentRef.current = buffer.value
      if (frameRef.current != null) return
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null
        setContent(contentRef.current)
      })
    })
  }, [])

  useEffect(() => cancelScheduledContent, [cancelScheduledContent])

  const clear = useCallback(async () => {
    const type = activeLogRef.current
    let buffer = buffersRef.current.get(type)
    if (!buffer) {
      buffer = new LogBuffer()
      buffersRef.current.set(type, buffer)
    } else {
      buffer.set('')
    }
    commitContent('')
    try {
      await logs[type].clearLog()
    } catch (error) {
      console.error(error)
    }
  }, [commitContent])

  return {
    types: appLogTypes,
    activeLog,
    setActiveLog,
    content,
    clear,
  }
}
