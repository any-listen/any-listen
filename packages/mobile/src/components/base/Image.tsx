import { isUrl } from '@any-listen/common/common'
import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import {
  Image as RNImage,
  View,
  type DimensionValue,
  type ImageStyle,
  type ImageURISource,
  type StyleProp,
  type ViewStyle,
} from 'react-native'

import { createStyleHook } from '@/app/hooks'
import NightLandscape from '@/assets/svgs/night_landscape.svg'
import { proxyServerState } from '@/modules/proxyServer'
import { BORDER_RADIUS } from '@/shared/constants'
import { defaultHeaders } from '@/shared/request'
import { buildUrl } from '@/shared/tools'
import { useColors } from '@/viewModules/theme/reactive'

import type { SvgComponent } from './Icon'

export interface ImageProps {
  src?: string | null
  icon?: SvgComponent
  alt?: string
  width?: DimensionValue
  height?: DimensionValue
  border?: boolean
  radius?: boolean
  cache?: boolean
  onError?: () => void
}

const FILE_RXP = /^file:\/\//i
const Image = memo(
  ({
    src,
    icon: IconComponent = NightLandscape,
    alt = 'PIC',
    width = '100%',
    height = '100%',
    border = true,
    radius = true,
    cache = true,
    onError,
  }: ImageProps) => {
    const styles = useStyles()
    const colors = useColors()
    const [isError, setIsError] = useState(false)

    useEffect(() => {
      if (src) setIsError(false)
    }, [src])

    const handleError = useCallback(() => {
      setIsError(true)
      onError?.()
    }, [onError])

    const sizeStyle = useMemo<{ width: DimensionValue; height: DimensionValue }>(() => ({ width, height }), [width, height])

    const imageSource = useMemo<ImageURISource | null>(() => {
      if (!src) return null
      const derivedSrc = buildUrl(src, proxyServerState.host)
      return {
        uri: isUrl(derivedSrc) ? derivedSrc : FILE_RXP.test(derivedSrc) ? derivedSrc : `file://${derivedSrc}`,
        headers: defaultHeaders,
        cache: cache ? 'force-cache' : 'reload',
      }
    }, [src, cache])

    const imageStyle = useMemo<StyleProp<ImageStyle>>(
      () => [
        styles.image,
        sizeStyle,
        border && styles.border,
        radius && styles.radius,
        { borderColor: colors['--color-primary-dark-200-alpha-800'] },
      ],
      [styles, sizeStyle, colors, border, radius]
    )

    const emptyStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.empty,
        sizeStyle,
        border && styles.border,
        radius && styles.radius,
        {
          backgroundColor: colors['--color-primary-light-200-alpha-900'],
          borderColor: colors['--color-primary-dark-200-alpha-900'],
        },
      ],
      [styles, sizeStyle, colors, border]
    )

    if (imageSource && !isError) {
      return <RNImage source={imageSource} style={imageStyle} resizeMode="cover" accessibilityLabel={alt} onError={handleError} />
    }

    return (
      <View style={emptyStyle}>
        <IconComponent width="78%" height="78%" color={colors['--color-primary-light-400-alpha-400']} />
      </View>
    )
  }
)

Image.displayName = 'Image'

export default Image

export const getSize = (uri: string, success: (width: number, height: number) => void, failure?: (error: any) => void) => {
  RNImage.getSize(uri, success, failure)
}
export const clearMemoryCache = async () => {
  // return Promise.all([RNImage.clearMemoryCache(), RNImage.clearDiskCache()])
}

const useStyles = createStyleHook({
  image: {
    aspectRatio: 1,
  },
  border: {
    borderWidth: 0.5,
  },
  radius: {
    borderRadius: BORDER_RADIUS,
  },
  empty: {
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
