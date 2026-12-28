import { memo, useCallback, useEffect, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { showNotify } from '@/components/apis/notify'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import TitleContent from '@/components/material/form/TitleContent'
import { useI18n } from '@/i18n'
import { dbService } from '@/modules/dbService'

const MusicCache = memo(() => {
  const styles = useStyles()
  const t = useI18n()
  const [urlCacheSize, setUrlCacheSize] = useState(0)
  const [lyricCacheSize, setLyricCacheSize] = useState(0)

  useEffect(() => {
    let mounted = true
    void dbService
      .musicUrlCount()
      .then((count) => {
        if (mounted) setUrlCacheSize(count)
      })
      .catch((error: unknown) => {
        console.error(error)
      })
    void dbService
      .rawLyricCount()
      .then((count) => {
        if (mounted) setLyricCacheSize(count)
      })
      .catch((error: unknown) => {
        console.error(error)
      })
    return () => {
      mounted = false
    }
  }, [])

  const handleClearUrlCache = useCallback(async () => {
    try {
      await dbService.musicUrlClear()
      setUrlCacheSize(0)
      showNotify(t('settings.other.clear_cache_success'))
    } catch (error) {
      console.error(error)
      showNotify(t('settings.other.clear_cache_failed', { msg: (error as Error).message }))
    }
  }, [t])

  const handleClearLyricCache = useCallback(async () => {
    try {
      await dbService.rawLyricClear()
      setLyricCacheSize(0)
      showNotify(t('settings.other.clear_cache_success'))
    } catch (error) {
      console.error(error)
      showNotify(t('settings.other.clear_cache_failed', { msg: (error as Error).message }))
    }
  }, [t])

  const handleClearUrlCachePress = useCallback(() => {
    void handleClearUrlCache()
  }, [handleClearUrlCache])
  const handleClearLyricCachePress = useCallback(() => {
    void handleClearLyricCache()
  }, [handleClearLyricCache])

  return (
    <TitleContent name={t('settings.other.music_cache')}>
      <View style={styles.content}>
        <Text size={13}>
          {t('settings.other.music_url_cache')}
          {urlCacheSize}
        </Text>
        <Text size={13}>
          {t('settings.other.music_lyric_cache')}
          {lyricCacheSize}
        </Text>
        <View style={styles.actions}>
          <Button min disabled={!urlCacheSize} onPress={handleClearUrlCachePress}>
            {t('settings.other.clear_music_url_cache')}
          </Button>
          <Button min disabled={!lyricCacheSize} onPress={handleClearLyricCachePress}>
            {t('settings.other.clear_music_lyric_cache')}
          </Button>
        </View>
      </View>
    </TitleContent>
  )
})

MusicCache.displayName = 'MusicCache'

export default MusicCache

const useStyles = createStyleHook({
  content: {
    gap: 6,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
})
