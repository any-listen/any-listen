import { memo, useCallback, useMemo } from 'react'
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native'

import { showExtensionDetailModal } from '@/components/apis/extensionDetail'
import Button from '@/components/base/Button'
import Image from '@/components/base/Image'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { extI18n } from '@/viewModules/extension/i18n'
import { useExtensionI18nVersion } from '@/viewModules/extension/reactive'
import { installOrUpdate } from '@/viewModules/extension/store/actions'
import { useColors } from '@/viewModules/theme/reactive'

import { ExtensionActionMenuTrigger } from './ActionMenu'
import Grants from './Grants'
import { useItemStyles } from './itemStyles'
import OfficialBadge from './OfficialBadge'

export interface OnlineItemProps {
  ext: AnyListen.IPCExtension.OnlineListItem
  onMore: (ext: AnyListen.IPCExtension.OnlineListItem) => void
}

const OnlineItem = memo(({ ext, onMore }: OnlineItemProps) => {
  const styles = useItemStyles()
  const colors = useColors()
  const t = useI18n()
  useExtensionI18nVersion()

  const version =
    !ext.installed || ext.currentVersion === ext.version ? `v${ext.version}` : `v${ext.currentVersion} → v${ext.version}`
  const name = extI18n.t(ext.id, ext.name)
  const description = ext.description ? extI18n.t(ext.id, ext.description) : ''
  const disabled = ext.installed && !ext.enabled

  const handleShowDetail = useCallback(() => {
    showExtensionDetailModal(ext)
  }, [ext])

  const handleInstallOrUpdate = useCallback(() => installOrUpdate(ext), [ext])

  const handleMorePress = useCallback(() => {
    onMore(ext)
  }, [ext, onMore])

  const cardStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.card, { backgroundColor: colors['--color-primary-light-200-alpha-900'] }, disabled ? styles.disabled : null],
    [colors, disabled, styles.card, styles.disabled]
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
        </View>
        <View style={styles.footerRight}>
          {ext.installed ? (
            <>
              {ext.currentVersion === ext.version ? null : (
                <Button min onPress={handleInstallOrUpdate}>
                  {ext.latest ? t('extension__action_downgrade') : t('extension__action_update')}
                </Button>
              )}
              <ExtensionActionMenuTrigger onPress={handleMorePress} />
            </>
          ) : (
            <Button min onPress={handleInstallOrUpdate}>
              {t('extension__action_install')}
            </Button>
          )}
        </View>
      </View>
    </View>
  )
})

OnlineItem.displayName = 'ExtensionOnlineItem'

export default OnlineItem
