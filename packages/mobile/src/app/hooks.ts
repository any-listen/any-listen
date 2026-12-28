import { useEffect, useState, useSyncExternalStore } from 'react'

import { scaleSizeW, setSpText } from '@/shared/pixelRatio'
import { createStyle, type Styles } from '@/shared/tools'
import { themeEvent } from '@/viewModules/theme/store/event'

import { appEvent } from './event'
import { appState } from './state'
import { windowSizeTools } from './windowSizeTools'

const subscribeReady = (callback: () => void) => {
  if (appState.inited) return () => {}
  return appEvent.once('inited', callback)
}
const getReady = () => appState.inited
export const useReady = () => {
  return useSyncExternalStore(subscribeReady, getReady)
}

export const useStyle = (_styles: Styles) => {
  const [styles, setStyles] = useState(() => createStyle(_styles))

  useEffect(() => {
    const unsub = appEvent.on('font_size_change', () => {
      requestAnimationFrame(() => {
        setStyles(createStyle(_styles))
      })
    })
    const unsub2 = windowSizeTools.onSizeChanged(() => {
      requestAnimationFrame(() => {
        setStyles(createStyle(_styles))
      })
    })
    return () => {
      unsub()
      unsub2()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return styles
}

const onFontSizeOrWindowSizeChange = (callback: () => void, useColor?: boolean) => {
  const unsub = appEvent.on('font_size_change', callback)
  const unsub2 = windowSizeTools.onSizeChanged(callback)
  const unsub3 = useColor ? themeEvent.on('updated', callback) : () => {}
  return () => {
    unsub()
    unsub2()
    unsub3()
  }
}

export const createStyleHook = <T extends Styles>(styles: T, useColor?: boolean) => {
  let ready = false
  let initialStyles: T
  onFontSizeOrWindowSizeChange(() => {
    ready = false
  }, useColor)
  const getInitialStyles = () => {
    if (!ready) {
      initialStyles = createStyle(styles)
      ready = true
    }
    return initialStyles
  }

  return () => {
    const [styles, setStyles] = useState(getInitialStyles)

    useEffect(() => {
      const unsub = onFontSizeOrWindowSizeChange(() => {
        requestAnimationFrame(() => {
          setStyles(getInitialStyles())
        })
      }, useColor)
      return () => {
        unsub()
      }
    }, [])

    return styles
  }
}

export const useFontSize = (size: number) => {
  const [fontSize, setFontSize] = useState(() => setSpText(size))

  useEffect(() => {
    const unsub = onFontSizeOrWindowSizeChange(() => {
      requestAnimationFrame(() => {
        setFontSize(setSpText(size))
      })
    })
    return () => {
      unsub()
    }
  }, [size])

  return fontSize
}

export const useIconSize = (size: number) => {
  const [iconSize, setIconSize] = useState(() => scaleSizeW(size))

  useEffect(() => {
    const unsub = onFontSizeOrWindowSizeChange(() => {
      requestAnimationFrame(() => {
        setIconSize(scaleSizeW(size))
      })
    })
    return () => {
      unsub()
    }
  }, [size])

  return iconSize
}

const getWindowSize = () => windowSizeTools.getSize()
export const useWindowSize = () => {
  const [size, setSize] = useState(getWindowSize)
  useEffect(() => {
    return windowSizeTools.onSizeChanged(setSize)
  }, [])
  return size
}

export const useBgPic = () => {
  const [value, update] = useState(appState.bgPic)

  useEffect(() => {
    return appEvent.on('bg_pic_updated', update)
  }, [])

  return value
}
