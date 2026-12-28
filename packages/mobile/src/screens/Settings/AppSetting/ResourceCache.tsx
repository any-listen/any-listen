import { sizeFormate } from '@any-listen/common/common'
import { memo, useCallback, useEffect, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { showNotify } from '@/components/apis/notify'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import TitleContent from '@/components/material/form/TitleContent'
import { useI18n } from '@/i18n'
import { clearCache, getCacheSize } from '@/modules/proxyServer'

const emptyCacheSize = '0 B'

const ResourceCache = memo(() => {
  const styles = useStyles()
  const t = useI18n()
  const [cacheSize, setCacheSize] = useState(emptyCacheSize)

  useEffect(() => {
    let mounted = true
    void getCacheSize()
      .then((size) => {
        if (mounted) setCacheSize(sizeFormate(size))
      })
      .catch((error: unknown) => {
        console.error(error)
      })
    return () => {
      mounted = false
    }
  }, [])

  const handleClearCache = useCallback(async () => {
    try {
      await clearCache()
      setCacheSize(emptyCacheSize)
      showNotify(t('settings.other.clear_cache_success'))
    } catch (error) {
      console.error(error)
      showNotify(t('settings.other.clear_cache_failed', { msg: (error as Error).message }))
    }
  }, [t])

  const handleClearCachePress = useCallback(() => {
    void handleClearCache()
  }, [handleClearCache])

  return (
    <TitleContent name={t('settings.other.resource_cache')} desc={t('settings.other.resource_cache_desc')}>
      <View style={styles.content}>
        <Text size={13}>
          {t('settings.other.resource_cache_label')}
          {cacheSize}
        </Text>
        <View style={styles.actions}>
          <Button min disabled={cacheSize === emptyCacheSize} onPress={handleClearCachePress}>
            {t('settings.other.clear_cache')}
          </Button>
        </View>
      </View>
    </TitleContent>
  )
})

ResourceCache.displayName = 'ResourceCache'

export default ResourceCache

const useStyles = createStyleHook({
  content: {
    gap: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
})
