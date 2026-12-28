import { memo, useCallback, useMemo } from 'react'
import { TouchableOpacity, View } from 'react-native'

import { showNotify } from '@/components/apis/notify'
import Icon from '@/components/base/Icon'
import { useI18n } from '@/i18n'

import { useItemStyles } from './itemStyles'
import { GRANT_ICONS } from './shared'

export interface GrantsProps {
  grants?: readonly AnyListen.Extension.Grant[]
}

const Grants = memo(({ grants }: GrantsProps) => {
  const styles = useItemStyles()
  const t = useI18n()

  const items = useMemo(() => {
    if (!grants?.length) return []
    return grants
      .map((grant) => ({
        grant,
        icon: GRANT_ICONS[grant],
        label: t(`extension__grant_${grant}`),
      }))
      .filter((item) => !!item.icon)
  }, [grants, t])

  const handlePress = useCallback((label: string) => {
    showNotify(label)
  }, [])

  if (!items.length) return null

  return (
    <View style={styles.grants}>
      {items.map((item) => (
        <TouchableOpacity
          key={item.grant}
          hitSlop={4}
          activeOpacity={0.6}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          onPress={() => {
            handlePress(item.label)
          }}
        >
          <Icon icon={item.icon} size={18} colorKey="--color-primary-alpha-600" />
        </TouchableOpacity>
      ))}
    </View>
  )
})

Grants.displayName = 'ExtensionGrants'

export default Grants
