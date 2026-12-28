import { memo, useMemo, type ComponentProps } from 'react'
import { Animated, TouchableOpacity } from 'react-native'

import Icon, { type SvgComponent } from '@/components/base/Icon'

interface PlaybackButtonProps {
  icon: SvgComponent
  size: number
  label: string
  onPress: () => void
  style: ComponentProps<typeof TouchableOpacity>['style']
  iconScale?: Animated.Value
  colorKey?: ComponentProps<typeof Icon>['colorKey']
  opacity?: number
}

const PlaybackButton = memo(
  ({ icon, size, label, onPress, style, iconScale, colorKey = '--color-button-font', opacity = 1 }: PlaybackButtonProps) => {
    const iconStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
      () => (iconScale ? { opacity, transform: [{ scale: iconScale }] } : { opacity }),
      [iconScale, opacity]
    )

    return (
      <TouchableOpacity
        style={style}
        activeOpacity={0.6}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
      >
        <Animated.View style={iconStyle}>
          <Icon icon={icon} size={size} colorKey={colorKey} />
        </Animated.View>
      </TouchableOpacity>
    )
  }
)

PlaybackButton.displayName = 'PlayDetailPlaybackButton'

export default PlaybackButton
