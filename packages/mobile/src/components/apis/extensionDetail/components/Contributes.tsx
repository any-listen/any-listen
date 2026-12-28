import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { useI18n } from '@/i18n'
import { useExtensionI18nVersion } from '@/viewModules/extension/reactive'

import { resolveContributesInfo } from '../contributesConfig'
import type { ExtensionDetailData } from '../shared'
import ContributesCardList from './ContributesCardList'
import ContributesGrantList from './ContributesGrantList'
import ContributesSection from './ContributesSection'

export interface ContributesProps {
  ext: ExtensionDetailData
}

const Contributes = memo(({ ext }: ContributesProps) => {
  const styles = useStyles()
  const t = useI18n()
  useExtensionI18nVersion()

  const info = resolveContributesInfo(ext, t)

  return (
    <View style={styles.root}>
      {info.grants.length ? (
        <ContributesSection title={t('extension.grants')}>
          <ContributesGrantList items={info.grants} />
        </ContributesSection>
      ) : null}

      {info.resources.length ? (
        <ContributesSection title={t('extension.resources')}>
          <ContributesCardList items={info.resources} />
        </ContributesSection>
      ) : null}

      {info.listProviders.length ? (
        <ContributesSection title={t('extension.list_providers')}>
          <ContributesCardList items={info.listProviders} />
        </ContributesSection>
      ) : null}

      {info.settings.length ? (
        <ContributesSection title={t('extension.settings')}>
          <ContributesCardList items={info.settings} />
        </ContributesSection>
      ) : null}

      {info.commands.length ? (
        <ContributesSection title={t('extension.commands')}>
          <ContributesCardList items={info.commands} />
        </ContributesSection>
      ) : null}
    </View>
  )
})

Contributes.displayName = 'ExtensionDetailContributes'

export default Contributes

const useStyles = createStyleHook({
  root: {
    gap: 15,
  },
})
