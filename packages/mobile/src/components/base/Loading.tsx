import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Animated, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Refresh from '@/assets/svgs/refresh.svg'
import { useI18n } from '@/i18n'
import { useColors } from '@/viewModules/theme/reactive'

import Button from './Button'
import Text from './Text'

export interface LoadingProps {
  loading: boolean
  error: boolean
  errorMessage?: string
  onreload?: () => void
}

interface FadeOverlayProps {
  visible: boolean
  delay?: number
  style?: StyleProp<ViewStyle>
  children?: ReactNode
}

const FadeOverlay = memo(({ visible, delay = 0, style, children }: FadeOverlayProps) => {
  const opacity = useRef(new Animated.Value(0)).current
  const [rendered, setRendered] = useState(visible)
  const renderedRef = useRef(visible)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let animation: Animated.CompositeAnimation | undefined

    if (visible) {
      if (!renderedRef.current) {
        renderedRef.current = true
        setRendered(true)
      }
      const show = () => {
        animation = Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        })
        animation.start()
      }
      if (delay > 0) timer = setTimeout(show, delay)
      else show()
    } else if (renderedRef.current) {
      animation = Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      })
      animation.start(({ finished }) => {
        if (!finished) return
        renderedRef.current = false
        setRendered(false)
      })
    }

    return () => {
      if (timer) clearTimeout(timer)
      animation?.stop()
    }
  }, [visible, delay, opacity])

  if (!rendered) return null

  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>
})

FadeOverlay.displayName = 'FadeOverlay'

const Loading = memo(({ loading, error, errorMessage, onreload }: LoadingProps) => {
  const styles = useStyles()
  const colors = useColors()
  const t = useI18n()

  const backdropStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.backdrop, { backgroundColor: colors['--color-content-background'] }],
    [styles, colors]
  )

  const textStyle = useMemo<StyleProp<TextStyle>>(() => [styles.text, { color: colors['--color-font'] }], [styles, colors])

  return (
    <>
      <FadeOverlay visible={loading} delay={800} style={styles.overlay}>
        <View style={backdropStyle} />
        <View style={styles.content}>
          <Text style={textStyle}>{t('list_loading')}</Text>
        </View>
      </FadeOverlay>
      <FadeOverlay visible={error} style={styles.overlay}>
        <View style={backdropStyle} />
        <View style={styles.content}>
          <Text style={textStyle}>{errorMessage ? t('list_error_message', { msg: errorMessage }) : t('list_error')}</Text>
          {onreload ? (
            <Button icon={Refresh} onPress={onreload}>
              {t('list_reload')}
            </Button>
          ) : null}
        </View>
      </FadeOverlay>
    </>
  )
})

Loading.displayName = 'Loading'

export default Loading

const useStyles = createStyleHook({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.7,
  },
  content: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 15,
  },
  text: {
    fontSize: 18,
  },
})
