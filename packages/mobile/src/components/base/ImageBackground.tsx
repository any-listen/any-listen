// https://github.com/facebook/react-native/blob/main/packages/react-native/Libraries/Image/ImageBackground.js
/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow
 * @format
 */

import { memo, useMemo } from 'react'
import { Image, StyleSheet, type ImageResizeMode, type ImageSourcePropType, type ImageStyle, type StyleProp } from 'react-native'

import { defaultHeaders } from '@/shared/request'

export interface ImageBackgroundProps {
  src?: ImageSourcePropType | string | null
  resizeMode?: ImageResizeMode
  style?: StyleProp<ImageStyle>
  blurRadius?: number
}

const ImageBackground = memo<ImageBackgroundProps>(({ src, resizeMode = 'cover', style, blurRadius }: ImageBackgroundProps) => {
  const source = useMemo<ImageSourcePropType | null>(() => {
    if (src == null) return null
    if (typeof src === 'number') return src
    if (typeof src === 'string') {
      if (!src || src === 'none') return null
      return { uri: src.startsWith('/') ? `file://${src}` : src, headers: defaultHeaders }
    }
    return src
  }, [src])
  const imageStyle = useMemo<StyleProp<ImageStyle>>(
    () => (style == null ? StyleSheet.absoluteFill : [StyleSheet.absoluteFill, style]),
    [style]
  )

  if (!source) return null

  return (
    <Image
      source={source}
      style={imageStyle}
      resizeMode={resizeMode}
      blurRadius={blurRadius}
      // fadeDuration={200}
      pointerEvents="none"
    />
  )
})

ImageBackground.displayName = 'ImageBackground'

export default ImageBackground
