import { memo, useCallback, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Button from '@/components/base/Button'
import Selection from '@/components/base/Selection'
import { useI18n } from '@/i18n'
import {
  openOnlineSonglistDetail,
  selectOnlineSonglistSort,
  selectOnlineSonglistTag,
} from '@/viewModules/resource/online/store/action'

import { useSonglistFiltersContext } from './context'
import OpenListModal from './OpenListModal'
import TagPicker from './TagPicker'

const SonglistHeaderRight = memo(() => {
  const styles = useStyles()
  const t = useI18n()
  const { sources, activeSource, tagGroups, activeTag, sortOptions, activeSort } = useSonglistFiltersContext()
  const [openListVisible, setOpenListVisible] = useState(false)
  const [openListSeq, setOpenListSeq] = useState(0)

  const handleOpenList = useCallback(() => {
    setOpenListSeq((seq) => seq + 1)
    setOpenListVisible(true)
  }, [])

  const handleOpenListVisibleChange = useCallback((visible: boolean) => {
    setOpenListVisible(visible)
  }, [])

  const handleOpenListConfirm = useCallback((params: { id: string; sid: string }) => {
    openOnlineSonglistDetail(params)
  }, [])

  return (
    <>
      <View style={styles.root}>
        <TagPicker style={styles.tagPicker} value={activeTag} groups={tagGroups} onChange={selectOnlineSonglistTag} />
        {sortOptions.length ? (
          <Selection
            min
            plain
            autoWidth
            value={activeSort}
            list={sortOptions}
            onChange={selectOnlineSonglistSort}
            style={styles.sortSelect}
          />
        ) : null}
        <Button
          min
          link
          disabled={!activeSource}
          style={styles.openBtn}
          onPress={handleOpenList}
          accessibilityLabel={t('online.songlist.open_list')}
        >
          {t('online.songlist.open_list')}
        </Button>
      </View>
      <OpenListModal
        key={openListSeq}
        visible={openListVisible}
        sources={sources}
        defaultSourceId={activeSource?.sId}
        onVisibleChange={handleOpenListVisibleChange}
        onConfirm={handleOpenListConfirm}
      />
    </>
  )
})

SonglistHeaderRight.displayName = 'OnlineSonglistHeaderRight'

export default SonglistHeaderRight

const useStyles = createStyleHook({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    maxWidth: '100%',
  },
  tagPicker: {
    maxWidth: 120,
    flexShrink: 1,
    minWidth: 0,
  },
  sortSelect: {
    maxWidth: 120,
    flexShrink: 1,
    minWidth: 0,
  },
  openBtn: {
    flexShrink: 0,
  },
})
