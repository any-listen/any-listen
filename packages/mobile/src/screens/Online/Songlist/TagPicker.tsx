import { memo, useCallback, useMemo, useState } from 'react'
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import AngleRightIcon from '@/assets/svgs/angle-right-solid.svg'
import BottomSheet from '@/components/base/BottomSheet'
import Icon from '@/components/base/Icon'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { useColors } from '@/viewModules/theme/reactive'

import type { SonglistTagGroup } from './hooks/useSonglistFilters'

interface TagChipProps {
  value: string
  label: string
  selected: boolean
  onSelect: (value: string) => void
}

const TagChip = memo(({ value, label, selected, onSelect }: TagChipProps) => {
  const styles = useStyles()
  const colors = useColors()
  const handlePress = useCallback(() => {
    onSelect(value)
  }, [onSelect, value])

  const chipStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.chip,
      {
        backgroundColor: colors[selected ? '--color-button-background-selected' : '--color-button-background'],
      },
    ],
    [colors, selected, styles.chip]
  )

  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={handlePress} style={chipStyle}>
      <Text size={13} colorKey={selected ? '--color-button-font-selected' : '--color-font'} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  )
})

TagChip.displayName = 'OnlineSonglistTagChip'

interface TagGroupBlockProps {
  group: SonglistTagGroup
  value: string
  onSelect: (value: string) => void
}

const TagGroupBlock = memo(({ group, value, onSelect }: TagGroupBlockProps) => {
  const styles = useStyles()

  return (
    <View style={styles.group}>
      <Text style={styles.groupTitle} size={12} colorKey="--color-font-label">
        {group.name}
      </Text>
      <View style={styles.tagsRow}>
        {group.tags.map((tag, index) => (
          <TagChip
            key={`${tag.value}_${index}`}
            value={tag.value}
            label={tag.label}
            selected={tag.value === value}
            onSelect={onSelect}
          />
        ))}
      </View>
    </View>
  )
})

TagGroupBlock.displayName = 'OnlineSonglistTagGroupBlock'

interface TagPickerProps {
  value: string
  groups: readonly SonglistTagGroup[]
  onChange: (tag: string) => void
  style?: StyleProp<ViewStyle>
}

const TagPicker = memo(({ value, groups, onChange, style }: TagPickerProps) => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()
  const [visible, setVisible] = useState(false)
  const defaultLabel = t('online.songlist.tags.default')

  const label = useMemo(() => {
    if (!value) return defaultLabel
    for (const group of groups) {
      const item = group.tags.find((tag) => tag.value === value)
      if (item) return item.label
    }
    return value
  }, [defaultLabel, groups, value])

  const handleOpen = useCallback(() => {
    setVisible(true)
  }, [])

  const handleSelect = useCallback(
    (tag: string) => {
      setVisible(false)
      onChange(tag)
    },
    [onChange]
  )

  const triggerStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.trigger, style], [style, styles.trigger])

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: visible }}
        accessibilityLabel={label}
        onPress={handleOpen}
        style={triggerStyle}
      >
        <Text style={styles.triggerLabel} size={12} numberOfLines={1}>
          {label}
        </Text>
        <View style={styles.triggerIcon}>
          <Icon icon={AngleRightIcon} size={10} color={colors['--color-font']} />
        </View>
      </Pressable>
      <BottomSheet visible={visible} maxHeightRatio={0.65} contentStyle={styles.sheetContent} onVisibleChange={setVisible}>
        <View style={styles.tagsRow}>
          <TagChip value="" label={defaultLabel} selected={!value} onSelect={handleSelect} />
        </View>
        {groups.map((group, index) => (
          <TagGroupBlock key={`${group.name}_${index}`} group={group} value={value} onSelect={handleSelect} />
        ))}
      </BottomSheet>
    </>
  )
})

TagPicker.displayName = 'OnlineSonglistTagPicker'

export default TagPicker

const useStyles = createStyleHook({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 28,
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  triggerLabel: {
    flexShrink: 1,
  },
  triggerIcon: {
    flexShrink: 0,
    marginLeft: 3,
    transform: [{ rotate: '90deg' }],
  },
  sheetContent: {
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 15,
  },
  group: {
    marginTop: 10,
  },
  groupTitle: {
    paddingBottom: 3,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 5,
  },
})
