import { useEffect, useMemo, useRef, useState } from 'react'
import { Animated } from 'react-native'

export const DEFAULT_DURATION = 800

export const useAnimateNumber = (val: number, duration = DEFAULT_DURATION, useNativeDriver = true) => {
  const [valueRange, setValueRange] = useState(() => ({ from: val, to: val }))
  const [finished, setFinished] = useState(true)

  if (valueRange.to !== val) {
    setValueRange({ from: valueRange.to, to: val })
    setFinished(false)
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const anim = useMemo(() => new Animated.Value(0), [val])
  const isFirstRenderRef = useRef(true)

  useEffect(() => {
    // Do not run animation on first rendering
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false
      return
    }

    const animation = Animated.timing(anim, {
      toValue: 1,
      duration,
      useNativeDriver,
    })
    animation.start(({ finished: done }) => {
      if (done) setFinished(true)
    })

    return () => {
      animation.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anim])

  const animNumber = useMemo(
    () =>
      anim.interpolate({
        inputRange: [0, 1],
        outputRange: [valueRange.from, valueRange.to],
      }),
    [anim, valueRange]
  )

  return [animNumber, finished] as const
}

export const useAnimateOnecNumber = (val: number, toVal: number, duration = DEFAULT_DURATION, useNativeDriver = true) => {
  const anim = useMemo(() => new Animated.Value(0), [])
  const [finished, setFinished] = useState(false)

  const animNumber = useMemo(
    () =>
      anim.interpolate({
        inputRange: [0, 1],
        outputRange: [val, toVal],
      }),
    [anim, val, toVal]
  )

  useEffect(() => {
    const animation = Animated.timing(anim, {
      toValue: 1,
      duration,
      useNativeDriver,
    })
    animation.start(({ finished: done }) => {
      if (done) setFinished(true)
    })

    return () => {
      animation.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anim])

  return [animNumber, finished] as const
}
