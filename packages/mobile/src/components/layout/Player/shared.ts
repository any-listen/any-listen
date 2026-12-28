import type { ViewStyle } from 'react-native'

import { BORDER_RADIUS } from '@/shared/constants'

const RIGHT_RADIUS = BORDER_RADIUS + 2

export const SHADOW_BLUR_RADIUS = 6

export const PLAYER_PANEL_RADIUS = {
  borderTopLeftRadius: BORDER_RADIUS,
  borderBottomLeftRadius: BORDER_RADIUS,
  borderTopRightRadius: RIGHT_RADIUS,
  borderBottomRightRadius: RIGHT_RADIUS,
}

export const createPlayerPanelShadow = (color: string): Pick<ViewStyle, 'boxShadow'> => ({
  boxShadow: [
    {
      offsetX: 0,
      offsetY: 0,
      blurRadius: SHADOW_BLUR_RADIUS,
      spreadDistance: 0,
      color,
    },
  ],
})
