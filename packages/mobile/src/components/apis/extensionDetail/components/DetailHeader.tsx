import { memo, useMemo } from 'react'
import { View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import GuaranteeIcon from '@/assets/svgs/guarantee.svg'
import WarningIcon from '@/assets/svgs/warning.svg'
import Icon from '@/components/base/Icon'
import Image from '@/components/base/Image'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { extI18n } from '@/viewModules/extension/i18n'
import { useExtensionI18nVersion } from '@/viewModules/extension/reactive'
import { useColors } from '@/viewModules/theme/reactive'

import type { ExtensionDetailData } from '../shared'

export interface DetailHeaderProps {
  ext: ExtensionDetailData
  localExt?: AnyListen.Extension.Extension
}

const DetailHeader = memo(({ ext, localExt }: DetailHeaderProps) => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()
  useExtensionI18nVersion()

  const extName = extI18n.t(ext.id, ext.name)
  const version = /^\d/.test(ext.version) ? `v${ext.version}` : ext.version
  const enabled = localExt?.enabled ?? false
  const titleDisabled = localExt != null && !enabled

  const titleStyle = useMemo<StyleProp<TextStyle>>(
    () => [styles.title, titleDisabled ? styles.titleDisabled : null],
    [styles.title, styles.titleDisabled, titleDisabled]
  )
  const statusStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.status,
      {
        backgroundColor: enabled ? colors['--color-primary-light-100-alpha-800'] : colors['--color-primary-dark-200-alpha-900'],
      },
    ],
    [colors, enabled, styles.status]
  )

  return (
    <View style={styles.header}>
      <View style={styles.icon}>
        <Image src={ext.icon} width="100%" height="100%" />
      </View>
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text style={titleStyle} size={16} numberOfLines={2}>
            {extName}
          </Text>
          {ext.official ? (
            <Icon icon={GuaranteeIcon} size={16} colorKey="--color-badge-secondary" style={styles.official} />
          ) : null}
        </View>
        <View style={styles.meta}>
          {ext.author ? (
            <Text size={14} colorKey="--color-font-label">
              {ext.author}
            </Text>
          ) : null}
          {ext.author ? (
            <Text size={14} colorKey="--color-font-label" style={styles.metaDot}>
              ·
            </Text>
          ) : null}
          <Text size={14} colorKey="--color-font-label">
            {version}
          </Text>
          {localExt ? (
            <>
              <Text size={14} colorKey="--color-font-label" style={styles.metaDot}>
                ·
              </Text>
              <View style={statusStyle}>
                <Text size={12} color={localExt.enabled ? colors['--color-primary'] : colors['--color-font-label']}>
                  {localExt.enabled ? t('extension__type_enabled') : t('extension__type_disabled')}
                </Text>
              </View>
            </>
          ) : null}
        </View>
        {localExt?.errorMessage ? (
          <View style={styles.errorRow}>
            <Icon icon={WarningIcon} size={16} colorKey="--color-font-error" />
            <Text size={12} colorKey="--color-font-error" numberOfLines={2} style={styles.errorText}>
              {localExt.errorMessage}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  )
})

DetailHeader.displayName = 'ExtensionDetailHeader'

export default DetailHeader

const useStyles = createStyleHook({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingTop: 4,
    paddingHorizontal: 15,
  },
  icon: {
    flexShrink: 0,
    width: 60,
    height: 60,
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    flexShrink: 1,
    fontWeight: '600',
    lineHeight: 22,
  },
  titleDisabled: {
    opacity: 0.5,
  },
  official: {
    flexShrink: 0,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 2,
  },
  metaDot: {
    marginHorizontal: 4,
  },
  status: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 2,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
  },
  errorText: {
    flex: 1,
    minWidth: 0,
  },
})
