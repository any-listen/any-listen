import type { ReactNode } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'

export interface ContributesSectionProps {
  title: string
  children: ReactNode
}

const ContributesSection = ({ title, children }: ContributesSectionProps) => {
  const styles = useStyles()

  return (
    <View style={styles.section}>
      <Text size={13} colorKey="--color-font-label" style={styles.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  )
}

ContributesSection.displayName = 'ExtensionDetailContributesSection'

export default ContributesSection

const useStyles = createStyleHook({
  section: {
    gap: 6,
  },
  sectionTitle: {
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
})
