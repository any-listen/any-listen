import { memo, useMemo } from 'react'
import { View, type StyleProp, type TextStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'
import Markdown from '@/components/common/Markdown'
import { extI18n } from '@/viewModules/extension/i18n'
import { useExtensionI18nVersion } from '@/viewModules/extension/reactive'
import { useColors } from '@/viewModules/theme/reactive'

import type { ExtensionDetailData } from '../shared'

export interface ReadmeProps {
  ext: ExtensionDetailData
}

const Readme = memo(({ ext }: ReadmeProps) => {
  const styles = useStyles()
  const colors = useColors()
  useExtensionI18nVersion()

  const description = ext.description ? extI18n.t(ext.id, ext.description) : ''
  const descriptionStyle = useMemo<StyleProp<TextStyle>>(
    () => [styles.description, { borderLeftColor: colors['--color-border'] }],
    [colors, styles.description]
  )

  return (
    <View style={styles.root}>
      {description ? (
        <Text style={descriptionStyle} size={13} colorKey="--color-font-label">
          {description}
        </Text>
      ) : null}
      {ext.readme ? (
        <View style={styles.markdown}>
          <Markdown content={ext.readme} />
        </View>
      ) : null}
    </View>
  )
})

Readme.displayName = 'ExtensionDetailReadme'

export default Readme

const useStyles = createStyleHook({
  root: {
    gap: 4,
  },
  description: {
    paddingLeft: 8,
    lineHeight: 20,
    borderLeftWidth: 5,
  },
  markdown: {
    marginTop: 6,
  },
})
