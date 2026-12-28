import { useCallback, useState } from 'react'

import type { DetailTabId } from '../shared'

export const useExtensionDetailModal = () => {
  const [visible, setVisible] = useState(true)
  const [infoVisible, setInfoVisible] = useState(false)
  const [tab, setTab] = useState<DetailTabId>('readme')

  const hide = useCallback(() => {
    setVisible(false)
  }, [])

  const handleVisibleChange = useCallback((nextVisible: boolean) => {
    if (!nextVisible) setVisible(false)
  }, [])

  const openInfo = useCallback(() => {
    setInfoVisible(true)
  }, [])

  const handleInfoVisibleChange = useCallback((nextVisible: boolean) => {
    if (!nextVisible) setInfoVisible(false)
  }, [])

  return { visible, infoVisible, tab, setTab, hide, handleVisibleChange, openInfo, handleInfoVisibleChange }
}
