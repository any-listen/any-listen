import { useMemo, type ComponentProps } from 'react'
import { Animated, TouchableOpacity } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import BackIcon from '@/assets/svgs/back.svg'
import ForwardIcon from '@/assets/svgs/forward.svg'
import Icon from '@/components/base/Icon'
import Text from '@/components/base/Text'

import type { HeaderNavPosition } from './navConfig'

export interface NavCollapsedProps {
  position: HeaderNavPosition
  expanded: boolean
  progress: Animated.Value
  label: string
  onPress: () => void
}

const NavCollapsed = ({ position, expanded, progress, label, onPress }: NavCollapsedProps) => {
  const styles = useStyle()

  const animatedStyle = useMemo<ComponentProps<typeof Animated.View>['style']>(
    () => ({
      opacity: progress.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [1, 0, 0],
      }),
      transform: [
        {
          translateX: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, position === 'left' ? -8 : 8],
          }),
        },
      ],
    }),
    [progress, position]
  )

  return (
    <Animated.View pointerEvents={expanded ? 'none' : 'auto'} style={[styles.collapsed, animatedStyle]}>
      <TouchableOpacity
        style={styles.collapsedButton}
        activeOpacity={0.6}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        {position === 'right' ? <Icon icon={BackIcon} size={16} colorKey="--color-primary-font" /> : null}
        <Text size={14} colorKey="--color-primary-font" numberOfLines={1} style={styles.collapsedText}>
          {label}
        </Text>
        {position === 'left' ? <Icon icon={ForwardIcon} size={16} colorKey="--color-primary-font" /> : null}
      </TouchableOpacity>
    </Animated.View>
  )
}

NavCollapsed.displayName = 'HeaderNavCollapsed'

export default NavCollapsed

const useStyle = createStyleHook({
  collapsed: {
    flexShrink: 1,
    minWidth: 0,
  },
  collapsedButton: {
    height: 34,
    maxWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  collapsedText: {
    flexShrink: 1,
  },
})
