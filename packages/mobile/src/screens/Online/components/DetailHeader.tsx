import { memo, useCallback, useMemo } from 'react'
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { createStyleHook } from '@/app/hooks'
import BackIcon from '@/assets/svgs/back.svg'
import Icon from '@/components/base/Icon'
import Text from '@/components/base/Text'
import { useI18n } from '@/i18n'
import { backFromOnlineDetail } from '@/viewModules/resource/online/store/action'
import { useColors } from '@/viewModules/theme/reactive'

import { ONLINE_DETAIL_HEADER_HEIGHT } from '../shared'

interface DetailHeaderProps {
  title: string
}

const DetailHeader = memo(({ title }: DetailHeaderProps) => {
  const styles = useStyle()
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const t = useI18n()

  const handleBack = useCallback(() => {
    backFromOnlineDetail()
  }, [])

  const headerStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.header,
      {
        paddingTop: insets.top,
        backgroundColor: colors['--color-floating-background'],
        borderBottomColor: colors['--color-primary-dark-200-alpha-900'],
      },
    ],
    [colors, insets.top, styles.header]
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
        <Text style={styles.title} size={16} numberOfLines={1}>
          {title}
        </Text>
      </View>
    </View>
  )
})

DetailHeader.displayName = 'OnlineDetailHeader'

export default DetailHeader

const useStyle = createStyleHook({
  header: {
    borderBottomWidth: 0.2,
  },
  bar: {
    height: ONLINE_DETAIL_HEADER_HEIGHT,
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
  title: {
    flex: 1,
    minWidth: 0,
    fontWeight: '600',
    paddingHorizontal: 4,
  },
})
