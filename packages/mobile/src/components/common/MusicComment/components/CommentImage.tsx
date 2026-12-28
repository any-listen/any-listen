import { memo, useEffect, useMemo, useState } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import Image, { getSize } from '@/components/base/Image'
import { scaleSizeH } from '@/shared/pixelRatio'

const MAX_IMAGE_HEIGHT = scaleSizeH(260)

export interface CommentImageProps {
  url: string
  maxWidth: number
}

const CommentImage = memo(({ url, maxWidth }: CommentImageProps) => {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)

  useEffect(() => {
    if (!maxWidth) return
    let cancelled = false
    getSize(
      url,
      (realWidth, realHeight) => {
        if (cancelled || !realWidth || !realHeight) return
        let width = realWidth
        let height = realHeight
        if (width > maxWidth) {
          width = maxWidth
          height = (realHeight * width) / realWidth
        }
        if (height > MAX_IMAGE_HEIGHT) {
          height = MAX_IMAGE_HEIGHT
          width = (realWidth * height) / realHeight
        }
        setSize({ width, height })
      },
      () => {
        if (!cancelled) setSize(null)
      }
    )
    return () => {
      cancelled = true
    }
  }, [maxWidth, url])

  const containerStyle = useMemo<StyleProp<ViewStyle>>(
    () => (size ? { width: size.width, height: size.height } : undefined),
    [size]
  )

  if (!size) return null

  return (
    <View style={containerStyle}>
      <Image src={url} />
    </View>
  )
})

CommentImage.displayName = 'CommentImage'

export default CommentImage
