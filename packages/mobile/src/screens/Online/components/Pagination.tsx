import { memo, useCallback } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'

interface PaginationProps {
  count: number
  limit: number
  page: number
  onChange: (page: number) => void
}

const Pagination = memo(({ count, limit, page, onChange }: PaginationProps) => {
  const styles = useStyle()
  const t = useI18n()
  const maxPage = Math.max(1, Math.ceil(count / limit))

  const handlePrev = useCallback(() => {
    if (page <= 1) return
    onChange(page - 1)
  }, [onChange, page])

  const handleNext = useCallback(() => {
    if (page >= maxPage) return
    onChange(page + 1)
  }, [maxPage, onChange, page])

  if (maxPage <= 1) return null

  return (
    <View style={styles.root}>
      <Button min disabled={page <= 1} accessibilityLabel={t('pagination__prev')} onPress={handlePrev}>
        {t('pagination__prev')}
      </Button>
      <Text size={13} colorKey="--color-font-label">
        {`${page} / ${maxPage}`}
      </Text>
      <Button min disabled={page >= maxPage} accessibilityLabel={t('pagination__next')} onPress={handleNext}>
        {t('pagination__next')}
      </Button>
    </View>
  )
})

Pagination.displayName = 'OnlinePagination'

export default Pagination

const useStyle = createStyleHook({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 12,
  },
})
