import { memo, useMemo, type ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { useColors } from '@/viewModules/theme/reactive'

export interface GuideCardProps {
  title: string
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

const GuideCard = memo(({ title, children, style }: GuideCardProps) => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()

  const cardStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.card,
      {
        backgroundColor: colors['--color-content-background'],
        borderColor: colors['--color-primary-alpha-700'],
        boxShadow: [
          {
            offsetX: 0,
            offsetY: 2,
            blurRadius: 14,
            spreadDistance: 0,
            color: colors['--color-box-shadow'],
          },
        ],
      },
      style,
    ],
    [colors, style, styles.card]
  )

  return (
    <View style={cardStyle}>
      <Text size={15} style={styles.title}>
        {title}
      </Text>
      {children}
      <Text size={12} colorKey="--color-font-label" style={styles.tip}>
        {t('novice_guide.tap_to_close')}
      </Text>
    </View>
  )
})

GuideCard.displayName = 'GuideCard'

export default GuideCard

const useStyles = createStyleHook({
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
  },
  title: {
    fontWeight: '700',
  },
  tip: {
    marginTop: 2,
  },
})
