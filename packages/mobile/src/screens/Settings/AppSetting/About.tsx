import { memo, useCallback } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import TitleContent from '@/components/material/form/TitleContent'
import { useI18n } from '@/i18n'
import { openUrl } from '@/shared/tools'
import { useColors } from '@/viewModules/theme/reactive'

const projectUrl = 'https://github.com/any-listen/any-listen'
const donateUrl = 'https://donate.toside.cn/qrcode/'

const About = memo(() => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()

  const handleOpenProject = useCallback(() => {
    void openUrl(projectUrl)
  }, [])
  const handleDonate = useCallback(() => {
    void openUrl(donateUrl)
  }, [])

  return (
    <TitleContent>
      <View style={styles.container}>
        <Text size={14} style={styles.p}>
          {t('settings__about_p1')}
        </Text>
        <Text size={14} style={styles.p}>
          {t('settings__about_p2')}
        </Text>
        <Text size={14} style={styles.p}>
          {t('settings__about_p3')}
        </Text>
        <View style={styles.linkRow}>
          <Text size={14}>{t('settings__about_p4')}</Text>
          <Button link onPress={handleOpenProject} textStyle={[styles.link, { color: colors['--color-primary'] }]}>
            {projectUrl}
          </Button>
        </View>
        <View style={styles.actions}>
          <Button onPress={handleDonate}>{t('donate')}</Button>
        </View>
      </View>
    </TitleContent>
  )
})

About.displayName = 'About'

export default About

const useStyles = createStyleHook({
  container: {
    gap: 8,
  },
  p: {
    lineHeight: 20,
  },
  linkRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  link: {
    textDecorationLine: 'underline',
  },
  actions: {
    flexDirection: 'row',
    marginTop: 4,
  },
})
