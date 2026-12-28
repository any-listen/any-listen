import { useCallback, useEffect, useRef, useState } from 'react'

import { useExtensionById, useExtensionLatestVersion } from '@/viewModules/extension/reactive'
import { getOnlineExtensionDetail } from '@/viewModules/extension/store/actions'

import {
  createOnlineDetailPlaceholder,
  isLocalExtension,
  type ExtensionDetailData,
  type ExtensionDetailSource,
  type ExtensionLoadStats,
} from '../shared'

const createLoadStats = (loading: boolean): ExtensionLoadStats => ({ loading, error: false, errorMessage: '' })

const createInitialDetailExt = (ext: ExtensionDetailSource): ExtensionDetailData =>
  isLocalExtension(ext) ? ext : createOnlineDetailPlaceholder(ext)

export const useExtensionDetail = (ext: ExtensionDetailSource) => {
  const remoteExtId = isLocalExtension(ext) ? null : ext.id
  const [detailExt, setDetailExt] = useState<ExtensionDetailData>(() => createInitialDetailExt(ext))
  const [loadStats, setLoadStats] = useState<ExtensionLoadStats>(() => createLoadStats(remoteExtId != null))
  const loadKeyRef = useRef(0)

  const applyLoadedDetail = useCallback((loadKey: number, detail: AnyListen.IPCExtension.RemoteOnlineDetail | null) => {
    if (loadKey !== loadKeyRef.current) return
    if (!detail) {
      setLoadStats({ loading: false, error: true, errorMessage: '' })
      return
    }
    setDetailExt(detail)
    setLoadStats(createLoadStats(false))
  }, [])

  const applyLoadError = useCallback((loadKey: number, error: unknown) => {
    console.log(error)
    if (loadKey !== loadKeyRef.current) return
    setLoadStats({
      loading: false,
      error: true,
      errorMessage: error instanceof Error ? error.message : String(error),
    })
  }, [])

  useEffect(() => {
    if (!remoteExtId) return
    const loadKey = ++loadKeyRef.current
    void getOnlineExtensionDetail(remoteExtId)
      .then((detail) => {
        applyLoadedDetail(loadKey, detail)
      })
      .catch((error: unknown) => {
        applyLoadError(loadKey, error)
      })
    return () => {
      // 让未完成的请求结果失效，避免卸载后写状态
      loadKeyRef.current += 1
    }
  }, [applyLoadError, applyLoadedDetail, remoteExtId])

  const reload = useCallback(async () => {
    if (!remoteExtId) return
    const loadKey = ++loadKeyRef.current
    setLoadStats(createLoadStats(true))
    try {
      const detail = await getOnlineExtensionDetail(remoteExtId)
      applyLoadedDetail(loadKey, detail)
    } catch (error) {
      applyLoadError(loadKey, error)
    }
  }, [applyLoadError, applyLoadedDetail, remoteExtId])

  const localExt = useExtensionById(detailExt.id)
  const latest = useExtensionLatestVersion(detailExt.id)

  return { detailExt, localExt, latest, loadStats, reload }
}
