import { memo, useCallback } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { showNotify } from '@/components/apis/notify'
import { resetNoviceGuide } from '@/components/apis/noviceGuide'
import Button from '@/components/base/Button'
import TitleContent from '@/components/material/form/TitleContent'
import { useI18n } from '@/i18n'

const NoviceGuide = memo(() => {
  const styles = useStyles()
  const t = useI18n()

  const handleReset = useCallback(async () => {
    try {
      await resetNoviceGuide()
      showNotify(t('settings.other.novice_guide_reset_success'))
    } catch (error) {
      console.error(error)
      showNotify(t('settings.other.novice_guide_reset_failed', { msg: (error as Error).message }))
    }
  }, [t])

  const handleResetPress = useCallback(() => {
    void handleReset()
  }, [handleReset])

  return (
    <TitleContent name={t('settings.other.novice_guide')} desc={t('settings.other.novice_guide_desc')}>
      <View style={styles.actions}>
        <Button min onPress={handleResetPress}>
          {t('settings.other.novice_guide_reset')}
        </Button>
      </View>
    </TitleContent>
  )
})

NoviceGuide.displayName = 'NoviceGuide'

export default NoviceGuide

const useStyles = createStyleHook({
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
})
