import { useMemo } from 'react'
import { Platform, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'
import { useColors } from '@/viewModules/theme/reactive'

import type { ContributesCardItem } from '../contributesConfig'

export interface ContributesCardListProps {
  items: readonly ContributesCardItem[]
}

const ContributesCardList = ({ items }: ContributesCardListProps) => {
  const styles = useStyles()
  const colors = useColors()

  const cardStyle = useMemo(
    () => [styles.item, { backgroundColor: colors['--color-primary-light-200-alpha-900'] }],
    [colors, styles.item]
  )

  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item.key} style={cardStyle}>
          <Text size={14} style={styles.itemName}>
            {item.name}
          </Text>
          {item.description ? (
            <Text size={13} colorKey="--color-font-label">
              {item.description}
            </Text>
          ) : null}
          {item.code ? (
            <Text size={13} colorKey="--color-font-label" style={styles.code} selectable>
              {item.code}
            </Text>
          ) : null}
        </View>
      ))}
    </View>
  )
}

ContributesCardList.displayName = 'ExtensionDetailContributesCardList'

export default ContributesCardList

const MONO_FONT = Platform.select({ android: 'monospace', ios: 'Menlo', default: 'monospace' })

const useStyles = createStyleHook({
  list: {
    gap: 6,
  },
  item: {
    gap: 2,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  itemName: {
    fontWeight: '500',
  },
  code: {
    fontFamily: MONO_FONT,
  },
})
