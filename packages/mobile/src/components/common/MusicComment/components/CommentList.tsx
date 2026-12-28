import { memo, useCallback, useMemo } from 'react'
import { FlatList, View, type ListRenderItem, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { PADDING_VERTICAL } from '@/shared/constants'

import { getCommentLoadErrorKey, getCommentLoadingKey, type CommentListState, type CommentType } from '../shared'
import { CommentFloorItem } from './CommentFloor'

export interface CommentListProps {
  type: CommentType
  state: CommentListState
  onRetry: () => void
  onLoadMore: () => void
}

const keyExtractor = (item: AnyListen.Resource.MusicCommentItem) => item.id

const CommentList = memo(({ type, state, onRetry, onLoadMore }: CommentListProps) => {
  const styles = useStyles()
  const t = useI18n()

  const loadingKey = getCommentLoadingKey(type)
  const loadErrorKey = getCommentLoadErrorKey(type)
  const hasList = state.list.length > 0

  const renderItem = useCallback<ListRenderItem<AnyListen.Resource.MusicCommentItem>>(({ item }) => {
    return <CommentFloorItem item={item} />
  }, [])

  const contentStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.content, hasList ? null : styles.contentEmpty],
    [hasList, styles.content, styles.contentEmpty]
  )

  const listEmpty = useMemo(() => {
    if (state.isLoadError) {
      return (
        <View style={styles.center}>
          <Button onPress={onRetry}>{t(loadErrorKey)}</Button>
        </View>
      )
    }
    if (state.isLoading) {
      return (
        <View style={styles.center}>
          <Text style={styles.label} size={14} colorKey="--color-font-label">
            {t(loadingKey)}
          </Text>
        </View>
      )
    }
    return (
      <View style={styles.center}>
        <Text style={styles.label} size={14} colorKey="--color-font-label">
          {t('music_comment.no_content')}
        </Text>
      </View>
    )
  }, [loadErrorKey, loadingKey, onRetry, state.isLoadError, state.isLoading, styles.center, styles.label, t])

  const listFooter = useMemo(() => {
    if (!hasList) return undefined
    if (state.isLoadError) {
      return (
        <View style={styles.footer}>
          <Button onPress={onRetry}>{t(loadErrorKey)}</Button>
        </View>
      )
    }
    if (state.isLoading) {
      return (
        <View style={styles.footer}>
          <Text size={13} colorKey="--color-font-label">
            {t(loadingKey)}
          </Text>
        </View>
      )
    }
    return undefined
  }, [hasList, loadErrorKey, loadingKey, onRetry, state.isLoadError, state.isLoading, styles.footer, t])

  return (
    <FlatList<AnyListen.Resource.MusicCommentItem>
      style={styles.list}
      data={state.list}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      ListEmptyComponent={listEmpty}
      ListFooterComponent={listFooter}
      contentContainerStyle={contentStyle}
      onEndReached={onLoadMore}
      onEndReachedThreshold={0.3}
      initialNumToRender={10}
      maxToRenderPerBatch={10}
      windowSize={7}
      showsVerticalScrollIndicator={false}
    />
  )
})

CommentList.displayName = 'CommentList'

export default CommentList

const useStyles = createStyleHook({
  list: {
    flex: 1,
    minHeight: 0,
  },
  content: {
    paddingHorizontal: 4,
    paddingBottom: PADDING_VERTICAL,
  },
  contentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  label: {
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
})
