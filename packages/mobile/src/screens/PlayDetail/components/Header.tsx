import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { Animated, Easing, TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { createStyleHook } from '@/app/hooks'
import BackIcon from '@/assets/svgs/back.svg'
import Icon from '@/components/base/Icon'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { navigationRef } from '@/navigation/ref'
import { useMusicName, useMusicSinger } from '@/viewModules/player/reactive'
import { useColors } from '@/viewModules/theme/reactive'

export const HEADER_BAR_HEIGHT = 56

const PAGE_COUNT = 2
const DOT_SIZE = 6
const ACTIVE_DOT_SCALE_X = 14 / DOT_SIZE

interface PageDotProps {
  active: boolean
  onPress: () => void
}

const PageDot = memo(({ active, onPress }: PageDotProps) => {
  const styles = useStyle()
  const colors = useColors()
  const [activeProgress] = useState(() => new Animated.Value(active ? 1 : 0))

  useEffect(() => {
    const animation = Animated.timing(activeProgress, {
      toValue: active ? 1 : 0,
      duration: 180,
      easing: Easing.out((value) => Easing.cubic(value)),
      useNativeDriver: true,
    })
    animation.start()
    return () => {
      animation.stop()
    }
  }, [active, activeProgress])

  const scaleX = useMemo(
    () =>
      activeProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [1, ACTIVE_DOT_SCALE_X],
      }),
    [activeProgress]
  )

  return (
    <TouchableOpacity
      style={styles.dotBtn}
      activeOpacity={0.6}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
    >
      <Animated.View
        style={[
          styles.dot,
          {
            backgroundColor: active ? colors['--color-primary'] : colors['--color-350'],
            transform: [{ scaleX }],
          },
        ]}
      />
    </TouchableOpacity>
  )
})

PageDot.displayName = 'PageDot'

interface PageDotsProps {
  pageIndex: number
  onPress: (index: number) => void
}

const PageDots = memo(({ pageIndex, onPress }: PageDotsProps) => {
  const styles = useStyle()
  const dots = useMemo(() => Array.from({ length: PAGE_COUNT }, (_, index) => index), [])
  const pressHandlers = useMemo(
    () =>
      dots.map((index) => () => {
        onPress(index)
      }),
    [dots, onPress]
  )

  return (
    <View style={styles.dots}>
      {dots.map((index) => (
        <PageDot key={index} active={index === pageIndex} onPress={pressHandlers[index]} />
      ))}
    </View>
  )
})

PageDots.displayName = 'PageDots'

interface HeaderProps {
  pageIndex: number
  onPagePress: (index: number) => void
}

const Header = memo(({ pageIndex, onPagePress }: HeaderProps) => {
  const styles = useStyle()
  const insets = useSafeAreaInsets()
  const t = useI18n()
  const musicName = useMusicName()
  const musicSinger = useMusicSinger()

  const handleBack = useCallback(() => {
    if (!navigationRef.isReady() || !navigationRef.canGoBack()) return
    navigationRef.goBack()
  }, [])

  const headerStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.header, { paddingTop: insets.top }],
    [insets.top, styles.header]
  )

  return (
    <View style={headerStyle}>
      <View style={styles.bar}>
        <TouchableOpacity
          style={styles.backBtn}
          activeOpacity={0.6}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t('btn_back')}
          onPress={handleBack}
        >
          <Icon icon={BackIcon} size={22} colorKey="--color-button-font" />
        </TouchableOpacity>
        <View style={styles.titleWrap}>
          <Text style={styles.name} size={16} numberOfLines={1}>
            {musicName}
          </Text>
          <Text style={styles.singer} size={12} colorKey="--color-font-label" numberOfLines={1}>
            {musicSinger}
          </Text>
        </View>
        <PageDots pageIndex={pageIndex} onPress={onPagePress} />
      </View>
    </View>
  )
})

Header.displayName = 'PlayDetailHeader'

export default Header

const useStyle = createStyleHook({
  header: {
    zIndex: 2,
  },
  bar: {
    height: HEADER_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  name: {
    fontWeight: '600',
  },
  singer: {
    marginTop: 1,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    paddingHorizontal: 6,
  },
  dotBtn: {
    width: 22,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
  },
})
