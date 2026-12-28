import { memo } from 'react'

import SearchInput, { type SearchInputContentStyle } from '@/components/material/SearchInput'
import { useI18n } from '@/i18n'

import { useSearch } from '../hooks/useSearch'

export interface SearchProps {
  onSearchSubmit?: (keyword: string) => void
  /** 透传给 SearchInput 的内容容器样式（用于淡出动画） */
  contentStyle?: SearchInputContentStyle
}

const Search = memo(({ onSearchSubmit, contentStyle }: SearchProps) => {
  const t = useI18n()
  const search = useSearch(onSearchSubmit)

  return (
    <SearchInput
      ref={search.inputRef}
      value={search.text}
      list={search.list}
      placeholder={t('search.placeholder')}
      oninput={search.handleInput}
      onsubmit={search.handleSubmit}
      onlistclick={search.handleListSelect}
      onActiveChange={search.onActiveChange}
      onContentRectChange={search.onContentRectChange}
      contentStyle={contentStyle}
    />
  )
})

Search.displayName = 'HeaderSearch'

export default Search
