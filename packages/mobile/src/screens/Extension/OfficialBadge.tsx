import { memo, useCallback } from 'react'
import { TouchableOpacity } from 'react-native'

import GuaranteeIcon from '@/assets/svgs/guarantee.svg'
import { showNotify } from '@/components/apis/notify'
import Icon from '@/components/base/Icon'
import { useI18n } from '@/i18n'

const OfficialBadge = memo(({ size = 18 }: { size?: number }) => {
  const t = useI18n()
  const handlePress = useCallback(() => {
    showNotify(t('extension.official'))
  }, [t])

  return (
    <TouchableOpacity
      hitSlop={6}
      activeOpacity={0.6}
      accessibilityRole="button"
      accessibilityLabel={t('extension.official')}
      onPress={handlePress}
    >
      <Icon icon={GuaranteeIcon} size={size} colorKey="--color-badge-secondary" />
    </TouchableOpacity>
  )
})

OfficialBadge.displayName = 'ExtensionOfficialBadge'

export default OfficialBadge
