import { useCallback, useEffect, useRef, useState } from 'react'

export interface OnlineQueryResult<T> {
  data: T | null
  loading: boolean
  error: boolean
  reload: () => void
}

interface QueryState<T> {
  key: string
  reloadSeq: number
  data: T | null
  error: boolean
}

export const useOnlineQuery = <T>(key: string | null, load: () => Promise<T>, keepPreviousData = false): OnlineQueryResult<T> => {
  const [reloadSeq, setReloadSeq] = useState(0)
  const [result, setResult] = useState<QueryState<T> | null>(null)
  const requestIdRef = useRef(0)
  const loadRef = useRef(load)

  useEffect(() => {
    loadRef.current = load
  }, [load])

  useEffect(() => {
    if (!key) return
    const requestId = ++requestIdRef.current
    let cancelled = false
    void loadRef
      .current()
      .then((data) => {
        if (cancelled || requestId !== requestIdRef.current) return
        setResult({ key, reloadSeq, data, error: false })
      })
      .catch((error: unknown) => {
        if (cancelled || requestId !== requestIdRef.current) return
        console.log(error)
        setResult({ key, reloadSeq, data: null, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [key, reloadSeq])

  const reload = useCallback(() => {
    setReloadSeq((seq) => seq + 1)
  }, [])

  const current = result?.key === key && result.reloadSeq === reloadSeq ? result : null
  const loading = !!key && current == null
  const error = current?.error ?? false
  const data = current
    ? current.error
      ? null
      : current.data
    : keepPreviousData && key
      ? result && !result.error
        ? result.data
        : null
      : null

  return { data, loading, error, reload }
}
