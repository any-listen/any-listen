import { useEffect, useMemo } from 'react'

import { useOnlineSearchType, useOnlineSearchTypes } from '@/viewModules/resource/online/reactive'
import type { OnlineSearchType } from '@/viewModules/resource/online/shared'
import { selectOnlineSearchType } from '@/viewModules/resource/online/store/action'

export const useOnlineActiveSearchType = () => {
  const types = useOnlineSearchTypes()
  const explicitType = useOnlineSearchType()
  const activeType = useMemo<OnlineSearchType | undefined>(
    () => (explicitType && types.includes(explicitType) ? explicitType : types[0]),
    [explicitType, types]
  )

  useEffect(() => {
    if (!types.length) return
    if (explicitType && types.includes(explicitType)) return
    selectOnlineSearchType(types[0])
  }, [explicitType, types])

  return useMemo(() => ({ types, activeType }), [activeType, types])
}
