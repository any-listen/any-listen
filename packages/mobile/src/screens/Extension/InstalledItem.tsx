import { memo, useCallback, useMemo } from 'react'
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native'

import WarningIcon from '@/assets/svgs/warning.svg'
import { showExtensionDetailModal } from '@/components/apis/extensionDetail'
import { showNotify } from '@/components/apis/notify'
import Button from '@/components/base/Button'
import Icon from '@/components/base/Icon'
import Image from '@/components/base/Image'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { extI18n } from '@/viewModules/extension/i18n'
import { useExtensionI18nVersion, useExtensionLatestVersion } from '@/viewModules/extension/reactive'
import { installOrUpdate } from '@/viewModules/extension/store/actions'
import { useColors } from '@/viewModules/theme/reactive'

import { ExtensionActionMenuTrigger } from './ActionMenu'
import Grants from './Grants'
import { useItemStyles } from './itemStyles'
import OfficialBadge from './OfficialBadge'

export interface InstalledItemProps {
  ext: AnyListen.Extension.Extension
  onMore: (ext: AnyListen.Extension.Extension) => void
}

const InstalledItem = memo(({ ext, onMore }: InstalledItemProps) => {
  const styles = useItemStyles()
  const colors = useColors()
  const t = useI18n()
  const latest = useExtensionLatestVersion(ext.id)
  useExtensionI18nVersion()

  const version = /^\d/.test(ext.version) ? `v${ext.version}` : ext.version
  const name = extI18n.t(ext.id, ext.name)
  const description = ext.description ? extI18n.t(ext.id, ext.description) : ''

  const handleShowDetail = useCallback(() => {
    showExtensionDetailModal(ext)
  }, [ext])

  const handleUpdate = useCallback(() => installOrUpdate(ext), [ext])

  const handleMorePress = useCallback(() => {
    onMore(ext)
  }, [ext, onMore])

  const handleErrorPress = useCallback(() => {
    if (!ext.errorMessage) return
    showNotify(t('extension.load_error', { msg: ext.errorMessage }))
  }, [ext.errorMessage, t])

  const cardStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.card, { backgroundColor: colors['--color-primary-light-200-alpha-900'] }, ext.enabled ? null : styles.disabled],
    [colors, ext.enabled, styles.card, styles.disabled]
  )

  return (
    <View style={cardStyle}>
      <TouchableOpacity style={styles.top} activeOpacity={0.7} accessibilityRole="button" onPress={handleShowDetail}>
        <Image src={ext.icon} width={60} height={60} />
        <View style={styles.info}>
          <View style={styles.titleRow}>
            <Text size={16} style={styles.name} numberOfLines={1}>
              {name}
            </Text>
            {ext.official ? <OfficialBadge /> : null}
          </View>
          {description ? (
            <Text size={14} colorKey="--color-font-label" numberOfLines={2}>
              {description}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>
      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <Grants grants={ext.grant} />
          <Text size={14} colorKey="--color-font-label" numberOfLines={1} style={styles.version}>
            {version}
          </Text>
          {ext.author ? (
            <Text size={14} colorKey="--color-font-label" numberOfLines={1} style={styles.author}>
              {ext.author}
            </Text>
          ) : null}
          {ext.loaded ? (
            <Text size={14} colorKey="--color-font-label">
              {ext.loadTimestamp}ms
            </Text>
          ) : ext.errorMessage ? (
            <TouchableOpacity
              style={styles.errorRow}
              activeOpacity={0.6}
              accessibilityRole="button"
              accessibilityLabel={t('extension.load_error', { msg: ext.errorMessage })}
              onPress={handleErrorPress}
            >
              <Icon icon={WarningIcon} size={12} colorKey="--color-font-error" />
              <Text size={16} colorKey="--color-font-error" numberOfLines={1} style={styles.errorText}>
                {ext.errorMessage}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
        <View style={styles.footerRight}>
          {latest ? null : (
            <Button min onPress={handleUpdate}>
              {t('extension__action_update')}
            </Button>
          )}
          <ExtensionActionMenuTrigger onPress={handleMorePress} />
        </View>
      </View>
    </View>
  )
})

InstalledItem.displayName = 'ExtensionInstalledItem'

export default InstalledItem
