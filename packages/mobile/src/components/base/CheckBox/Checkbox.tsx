import { ComponentProps, memo, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, Pressable, type GestureResponderEvent } from 'react-native'

import { createStyleHook, useIconSize } from '@/app/hooks'
import CheckFalse from '@/assets/svgs/checkbox-blank.svg'
import CheckTrue from '@/assets/svgs/checked_checkbox.svg'

import Icon from '../Icon'

export interface Props {
  /**
   * Status of checkbox.
   */
  status: 'checked' | 'unchecked'
  /**
   * Whether checkbox is disabled.
   */
  disabled?: boolean
  /**
   * Function to execute on press.
   */
  onPress?: (e: GestureResponderEvent) => void

  size?: number

  /**
   * Custom color for checkbox.
   */
  tintColors: {
    true: string
    false: string
  }

  /**
   * Whether the checkbox is exposed to accessibility services.
   * Set to false when a parent component provides the accessibility node.
   */
  accessible?: boolean
  /**
   * Accessibility role, defaults to checkbox
   */
  accessibilityRole?: 'checkbox' | 'radio'
  accessibilityLabel?: string
}

const BASE_SIZE = 24
const ANIMATION_DURATION = 180

/**
 * Checkboxes allow the selection of multiple options from a set.
 * This component follows platform guidelines for Android, but can be used
 * on any platform.
 */
const Checkbox = memo(
  ({
    status,
    disabled,
    size = 1,
    onPress,
    tintColors,
    accessible = true,
    accessibilityRole = 'checkbox',
    accessibilityLabel,
  }: Props) => {
    const styles = useStyles()
    const iconSize = useIconSize(BASE_SIZE * size)
    const checked = status === 'checked'

    const [progress] = useState(() => new Animated.Value(checked ? 1 : 0))
    const prevCheckedRef = useRef(checked)

    useEffect(() => {
      // Do not run animation on first rendering or when the status has not changed
      if (prevCheckedRef.current === checked) return
      prevCheckedRef.current = checked

      const animation = Animated.timing(progress, {
        toValue: checked ? 1 : 0,
        duration: ANIMATION_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      })
      animation.start()

      return () => {
        animation.stop()
      }
    }, [checked, progress])

    const uncheckedStyle = useMemo<ComponentProps<Animated.View>['style']>(
      () => [
        styles.fillContainer,
        {
          borderColor: tintColors.false,
          // backgroundColor: tintColors.false,
          borderWidth: 1,
          borderRadius: 2.6,
          margin: 2.5,
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0],
            extrapolate: 'clamp',
          }),
        },
      ],
      [progress, styles.fillContainer]
    )

    const checkedStyle = useMemo<ComponentProps<Animated.View>['style']>(
      () => [
        styles.fillContainer,
        {
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 1],
            extrapolate: 'clamp',
          }),
          transform: [
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.6, 1],
                extrapolate: 'clamp',
              }),
            },
          ],
        },
      ],
      [progress, styles.fillContainer]
    )

    const containerStyle = useMemo(() => [styles.container, { width: iconSize, height: iconSize }], [styles.container, iconSize])

    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessible={accessible}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled, checked }}
        accessibilityLiveRegion="polite"
        style={containerStyle}
      >
        <Animated.View pointerEvents="none" style={uncheckedStyle}>
          {/* <View icon={CheckFalse} rawSize={iconSize} color={tintColors.false} /> */}
        </Animated.View>
        <Animated.View pointerEvents="none" style={checkedStyle}>
          <Icon icon={CheckTrue} rawSize={iconSize} color={tintColors.true} />
        </Animated.View>
      </Pressable>
    )
  }
)

Checkbox.displayName = 'Checkbox'

const useStyles = createStyleHook(
  {
    container: {
      alignItems: 'center',
      justifyContent: 'center',
      // backgroundColor: 'rgba(0, 0, 0, 0.2)',
    },
    fillContainer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
  },
  true
)

export default Checkbox
