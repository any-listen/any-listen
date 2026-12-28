import { useEffect, useMemo, useRef, useState } from 'react'
import { Animated } from 'react-native'

const ANIMATION_DURATION = 800

export const useAnimateColor = (color: string) => {
  const [colorRange, setColorRange] = useState(() => ({ from: color, to: color }))
  const [finished, setFinished] = useState(true)

  if (colorRange.to !== color) {
    setColorRange({ from: colorRange.to, to: color })
    setFinished(false)
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const anim = useMemo(() => new Animated.Value(0), [color])
  const isFirstRenderRef = useRef(true)

  useEffect(() => {
    // Do not run animation on first rendering
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false
      return
    }

    const animation = Animated.timing(anim, {
      toValue: 1,
      duration: ANIMATION_DURATION,
      useNativeDriver: false,
    })
    animation.start(({ finished: done }) => {
      if (done) setFinished(true)
    })

    return () => {
      animation.stop()
    }
  }, [anim])

  const animColor = useMemo(
    () =>
      anim.interpolate({
        inputRange: [0, 1],
        outputRange: [colorRange.from, colorRange.to],
      }),
    [anim, colorRange]
  )

  return [animColor, finished] as const
}
