import { memo, useMemo } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { HEADER_HEIGHT } from '@/shared/constants'

const Header = memo(({ children }: { children?: React.ReactNode }) => {
  const insets = useSafeAreaInsets()
  const containerStyle = useMemo<StyleProp<ViewStyle>>(
    () => ({
      height: HEADER_HEIGHT + insets.top,
      paddingTop: insets.top,
    }),
    [insets.top]
  )
  return <View style={containerStyle}>{children}</View>
})

Header.displayName = 'Header'

export default Header
