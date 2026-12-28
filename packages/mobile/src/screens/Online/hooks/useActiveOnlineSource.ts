import { useEffect, useMemo } from 'react'

import { useOnlineSourceId } from '@/viewModules/resource/online/reactive'
import type { OnlineSource } from '@/viewModules/resource/online/shared'
import { selectOnlineSource } from '@/viewModules/resource/online/store/action'

export const useActiveOnlineSource = (sources: readonly OnlineSource[], enabled = true) => {
  const sourceId = useOnlineSourceId()
  const activeSource = useMemo(() => {
    if (!sources.length) return undefined
    if (sourceId) {
      const target = sources.find((source) => source.sId === sourceId)
      if (target) return target
    }
    return sources[0]
  }, [sourceId, sources])

  useEffect(() => {
    if (!enabled || !sources.length) return
    if (sourceId && sources.some((source) => source.sId === sourceId)) return
    selectOnlineSource(sources[0].sId)
  }, [enabled, sourceId, sources])

  return activeSource
}
