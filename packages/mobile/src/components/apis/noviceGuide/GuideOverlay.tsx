import { memo, useCallback, useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Animated, BackHandler, Pressable } from 'react-native'

import { createStyleHook } from '@/app/hooks'

import { easeInCubic, easeOutCubic } from './shared'

const SHOW_DURATION = 220
const HIDE_DURATION = 160

export interface GuideOverlayProps {
  onClose: () => void
  children?: ReactNode
}

const GuideOverlay = memo(({ onClose, children }: GuideOverlayProps) => {
  const styles = useStyles()
  const [progress] = useState(() => new Animated.Value(0))
  const closingRef = useRef(false)

  const requestClose = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    Animated.timing(progress, {
      toValue: 0,
      duration: HIDE_DURATION,
      easing: easeInCubic,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onClose()
    })
  }, [onClose, progress])

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: SHOW_DURATION,
      easing: easeOutCubic,
      useNativeDriver: true,
    })
    animation.start()
    return () => {
      animation.stop()
    }
  }, [progress])

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      requestClose()
      return true
    })
    return () => {
      subscription.remove()
    }
  }, [requestClose])

  const rootStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => [styles.root, { opacity: progress }],
    [progress, styles.root]
  )

  return (
    <Animated.View style={rootStyle}>
      <Pressable accessible={false} style={styles.pressable} onPress={requestClose}>
        {children}
      </Pressable>
    </Animated.View>
  )
})

GuideOverlay.displayName = 'GuideOverlay'

export default GuideOverlay

const useStyles = createStyleHook({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 300,
    elevation: 300,
  },
  pressable: {
    flex: 1,
  },
})
