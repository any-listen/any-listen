import { memo, useCallback, useMemo } from 'react'
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Loading from '@/components/base/Loading'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { useColors } from '@/viewModules/theme/reactive'

import { useMusicComment } from '../hooks/useMusicComment'
import CommentList from './CommentList'

export interface MusicCommentMainProps {
  musicInfo: AnyListen.Music.MusicInfo
  source: AnyListen.IPCResource.SourceItem | null
  refreshToken: number
}

const MusicCommentMain = memo(({ musicInfo, source, refreshToken }: MusicCommentMainProps) => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()
  const { available, commonState, activeTab, setActiveTab, hotComment, newComment, loadMore, retry, reload } = useMusicComment(
    musicInfo,
    source,
    refreshToken
  )

  const mainStyle = useMemo<StyleProp<ViewStyle>>(() => [styles.main], [colors, styles.main])

  const handleHotTab = useCallback(() => {
    setActiveTab('hot')
  }, [setActiveTab])

  const handleNewTab = useCallback(() => {
    setActiveTab('new')
  }, [setActiveTab])

  const handleRetry = useCallback(() => {
    retry(activeTab)
  }, [activeTab, retry])

  const handleLoadMore = useCallback(() => {
    loadMore(activeTab)
  }, [activeTab, loadMore])

  const activeState = activeTab === 'hot' ? hotComment : newComment
  const inactiveColor = colors['--color-font']
  const activeColor = colors['--color-primary']

  return (
    <View style={mainStyle}>
      {available ? (
        <>
          <View style={styles.tabHeader}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.tabBtn}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === 'hot' }}
              onPress={handleHotTab}
            >
              <Text size={13} color={activeTab === 'hot' ? activeColor : inactiveColor}>
                {t('music_comment.hot_title')} ({hotComment.total})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.tabBtn}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === 'new' }}
              onPress={handleNewTab}
            >
              <Text size={13} color={activeTab === 'new' ? activeColor : inactiveColor}>
                {t('music_comment.new_title')} ({newComment.total})
              </Text>
            </TouchableOpacity>
          </View>
          <CommentList key={activeTab} type={activeTab} state={activeState} onRetry={handleRetry} onLoadMore={handleLoadMore} />
        </>
      ) : (
        <Text style={styles.unavailable} size={14} colorKey="--color-font-label">
          {t('music_comment.unavailable')}
        </Text>
      )}
      <Loading loading={commonState.loading} error={commonState.error} onreload={reload} />
    </View>
  )
})

MusicCommentMain.displayName = 'MusicCommentMain'

export default MusicCommentMain

const useStyles = createStyleHook({
  main: {
    position: 'relative',
    flex: 1,
    minHeight: 0,
    borderRadius: 4,
  },
  tabHeader: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  tabBtn: {
    paddingVertical: 8,
    paddingHorizontal: 5,
  },
  unavailable: {
    flex: 1,
    paddingTop: 40,
    textAlign: 'center',
  },
})
