import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Icon from '@/components/base/Icon'
import Text from '@/components/base/Text'

import type { ContributesGrantItem } from '../contributesConfig'

export interface ContributesGrantListProps {
  items: readonly ContributesGrantItem[]
}

const ContributesGrantList = ({ items }: ContributesGrantListProps) => {
  const styles = useStyles()

  return (
    <View style={styles.list}>
      {items.map((grant) => (
        <View key={grant.id} style={styles.item}>
          <Icon icon={grant.icon} size={18} />
          <Text size={14}>{grant.label}</Text>
        </View>
      ))}
    </View>
  )
}

ContributesGrantList.displayName = 'ExtensionDetailContributesGrantList'

export default ContributesGrantList

const useStyles = createStyleHook({
  list: {
    gap: 6,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
})
