import { memo, useCallback, useMemo, useState } from 'react'
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import ThumbsUpIcon from '@/assets/svgs/thumbs_up.svg'
import Icon from '@/components/base/Icon'
import Image from '@/components/base/Image'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { BORDER_RADIUS } from '@/shared/constants'
import { dateFormat2 } from '@/shared/tools'
import { useColors } from '@/viewModules/theme/reactive'

import CommentImage from './CommentImage'

export interface CommentFloorItemProps {
  item: AnyListen.Resource.MusicCommentItem
  nested?: boolean
}

export const CommentFloorItem = memo(({ item, nested = false }: CommentFloorItemProps) => {
  const colors = useColors()
  const styles = useStyles()
  const t = useI18n()
  const [imagesWidth, setImagesWidth] = useState(0)

  const handleImagesLayout = useCallback((event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout
    setImagesWidth((prev) => (Math.abs(prev - width) > 0.5 ? width : prev))
  }, [])

  const nestedStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.nested, { backgroundColor: colors['--color-primary-light-500-alpha-700'] }],
    [colors, styles.nested]
  )
  const rootStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.root, { backgroundColor: colors['--color-primary-light-500-alpha-700'] }],
    [colors, styles.root]
  )

  return (
    <View style={nested ? nestedStyle : rootStyle}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Image src={item.avatar} />
          </View>
          <View style={styles.info}>
            <View style={styles.baseInfo}>
              <Text style={styles.name} size={13} colorKey="--color-650" numberOfLines={1}>
                {item.userName}
              </Text>
              <View style={styles.metaInfo}>
                {item.time ? (
                  <Text style={styles.label} size={12} colorKey="--color-450">
                    {dateFormat2(item.time)}
                  </Text>
                ) : null}
                {item.location ? (
                  <Text style={styles.label} size={12} colorKey="--color-450" numberOfLines={1}>
                    {t('music_comment.location', { location: item.location })}
                  </Text>
                ) : null}
              </View>
            </View>
            {item.likedCount == null ? null : (
              <View style={styles.likes}>
                <Icon icon={ThumbsUpIcon} size={11} colorKey="--color-primary-alpha-500" />
                <Text size={11} colorKey="--color-450">
                  {item.likedCount}
                </Text>
              </View>
            )}
          </View>
        </View>
        <Text style={styles.commentText} size={14} selectable>
          {item.text}
        </Text>
        {item.images?.length ? (
          <View style={styles.images} onLayout={handleImagesLayout}>
            {item.images.map((url, index) => (
              <CommentImage key={`${url}_${index}`} url={url} maxWidth={imagesWidth} />
            ))}
          </View>
        ) : null}
      </View>
      {item.reply?.length ? <CommentFloor comments={item.reply} nested /> : null}
    </View>
  )
})

CommentFloorItem.displayName = 'CommentFloorItem'

export interface CommentFloorProps {
  comments: AnyListen.Resource.MusicCommentItem[]
  nested?: boolean
}

export function CommentFloor({ comments, nested = false }: CommentFloorProps) {
  return comments.map((item) => <CommentFloorItem key={item.id} item={item} nested={nested} />)
}

export default memo(CommentFloor)

const useStyles = createStyleHook({
  content: {
    // paddingVertical: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  avatar: {
    flexShrink: 0,
    width: 40,
    height: 40,
  },
  info: {
    flex: 1,
    minWidth: 0,
    // marginRight: 10,
    flexDirection: 'row',
    gap: 15,
    minHeight: 40,
  },
  baseInfo: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'space-evenly',
  },
  metaInfo: {
    flexDirection: 'row',
    gap: 10,
    minWidth: 0,
    overflow: 'hidden',
  },
  name: {
    flexShrink: 1,
  },
  label: {
    flexShrink: 0,
  },
  likes: {
    flexShrink: 0,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingTop: 3,
  },
  commentText: {
    marginTop: 6,
    lineHeight: 21,
    textAlign: 'justify',
  },
  images: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 5,
  },
  root: {
    padding: 10,
    borderRadius: BORDER_RADIUS,
    marginBottom: 6,
  },
  nested: {
    marginTop: 6,
    padding: 10,
    marginLeft: 12,
    borderRadius: BORDER_RADIUS,
  },
})
