import { dateFormat } from '@any-listen/common/common'
import { EXTENSION_ENGINE } from '@any-listen/common/constants'
import { memo, useCallback, useMemo, type ReactNode } from 'react'
import { Platform, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { openUrl } from '@/shared/tools'
import { useColors } from '@/viewModules/theme/reactive'

import type { ExtensionDetailData } from '../shared'

export interface AsideProps {
  ext: ExtensionDetailData
  localExt?: AnyListen.Extension.Extension
}

const MetaItem = ({ label, children, styles }: { label: string; children: ReactNode; styles: ReturnType<typeof useStyles> }) => {
  return (
    <View style={styles.metaItem}>
      <Text style={styles.metaLabel} size={11} colorKey="--color-font-label">
        {label}
      </Text>
      <View style={styles.metaValue}>{children}</View>
    </View>
  )
}

const Aside = memo(({ ext, localExt }: AsideProps) => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()
  const onlineExt = 'create_timestamp' in ext ? ext : null

  const handleOpenHomepage = useCallback(() => {
    if (!ext.homepage) return
    void openUrl(ext.homepage)
  }, [ext.homepage])

  const rootStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.root, { borderTopColor: colors['--color-border'] }],
    [colors, styles.root]
  )
  const linkStyle = useMemo<StyleProp<TextStyle>>(
    () => [styles.link, { color: colors['--color-primary'] }],
    [colors, styles.link]
  )

  return (
    <View style={rootStyle}>
      <MetaItem label={t('extension.id')} styles={styles}>
        <Text selectable size={14} colorKey="--color-font-label" style={styles.idValue}>
          {ext.id}
        </Text>
      </MetaItem>

      {ext.license ? (
        <MetaItem label={t('extension.license')} styles={styles}>
          <Text size={14}>{ext.license}</Text>
        </MetaItem>
      ) : null}

      {ext.target_engine ? (
        <MetaItem label={t('extension.target_engine')} styles={styles}>
          <Text size={14}>{t('extension.target_engine_val', { target: ext.target_engine, current: EXTENSION_ENGINE })}</Text>
        </MetaItem>
      ) : null}

      {localExt ? (
        <>
          <MetaItem label={t('extension.load_timestamp')} styles={styles}>
            <Text size={14}>{localExt.loaded ? `${localExt.loadTimestamp}ms` : '-'}</Text>
          </MetaItem>
          <MetaItem label={t('extension.install_updated_timestamp')} styles={styles}>
            <Text size={14}>{dateFormat(localExt.updatedTimestamp || localExt.installedTimestamp, 'Y-M-D h:m:s')}</Text>
          </MetaItem>
        </>
      ) : null}

      {onlineExt ? (
        <>
          <MetaItem label={t('extension.create_timestamp')} styles={styles}>
            <Text size={14}>{dateFormat(onlineExt.create_timestamp, 'Y-M-D h:m:s')}</Text>
          </MetaItem>
          <MetaItem label={t('extension.updated_timestamp')} styles={styles}>
            <Text size={14}>{dateFormat(onlineExt.update_timestamp, 'Y-M-D h:m:s')}</Text>
          </MetaItem>
        </>
      ) : null}

      {ext.homepage ? (
        <MetaItem label={t('extension.links')} styles={styles}>
          <Button link onPress={handleOpenHomepage} textStyle={linkStyle}>
            {t('extension.homepage')}
          </Button>
        </MetaItem>
      ) : null}
    </View>
  )
})

Aside.displayName = 'ExtensionDetailAside'

export default Aside

const MONO_FONT = Platform.select({ android: 'monospace', ios: 'Menlo', default: 'monospace' })

const useStyles = createStyleHook({
  root: {
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaLabel: {
    flexShrink: 0,
    minWidth: 68,
    paddingTop: 1,
  },
  metaValue: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
  },
  idValue: {
    fontFamily: MONO_FONT,
  },
  link: {
    fontSize: 14,
    textDecorationLine: 'underline',
  },
})
