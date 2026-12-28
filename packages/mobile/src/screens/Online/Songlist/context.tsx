import { createContext, useContext, type ReactNode } from 'react'

import { useSonglistFilters, type SonglistFiltersState } from './hooks/useSonglistFilters'

const SonglistFiltersContext = createContext<SonglistFiltersState | null>(null)

interface SonglistFiltersProviderProps {
  enabled: boolean
  children: ReactNode
}

// 筛选状态只服务歌单视图与头部右侧控件，放在 Provider 内订阅可避免整页重渲染
export const SonglistFiltersProvider = ({ enabled, children }: SonglistFiltersProviderProps) => {
  const filters = useSonglistFilters(enabled)
  return <SonglistFiltersContext.Provider value={filters}>{children}</SonglistFiltersContext.Provider>
}

export const useSonglistFiltersContext = () => {
  const filters = useContext(SonglistFiltersContext)
  if (!filters) throw new Error('useSonglistFiltersContext must be used within SonglistFiltersProvider')
  return filters
}
