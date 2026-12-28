import { LIST_IDS } from '@any-listen/common/constants'
import { useEffect } from 'react'
import { BackHandler } from 'react-native'

import { useCurrentRoute } from '@/navigation/reactive'
import { LIBRARY_SCREEN } from '@/navigation/screenNames'
import { useLibrarySelectedListId } from '@/viewModules/page/reactive'
import { switchToPrevLibraryList } from '@/viewModules/page/store/commit'

/**
 * 单独隔离路由与选中列表订阅，避免 LibraryScreen 容器因这两个状态变化而重渲染。
 */
const LibraryBackHandler = () => {
  const currentRoute = useCurrentRoute()
  const selectedListId = useLibrarySelectedListId()

  useEffect(() => {
    if (currentRoute !== LIBRARY_SCREEN || selectedListId !== LIST_IDS.LAST_PLAYED) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      switchToPrevLibraryList()
      return true
    })
    return () => {
      subscription.remove()
    }
  }, [currentRoute, selectedListId])

  return null
}

export default LibraryBackHandler
