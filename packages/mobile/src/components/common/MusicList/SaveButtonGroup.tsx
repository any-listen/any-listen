import { memo, useCallback, useMemo, useRef } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import FavoriteFolderIcon from '@/assets/svgs/favorite_folder.svg'
import MoreIcon from '@/assets/svgs/more.svg'
import Button, { BUTTON_BORDER_RADIUS, type BtnType } from '@/components/base/Button'
import type { DropdownAnchor } from '@/components/base/Dropdown'
import { useI18n } from '@/i18n'

export interface SaveButtonGroupProps {
  disabled: boolean
  min?: boolean
  onSave?: () => void | Promise<void>
  onMore?: (anchor: DropdownAnchor) => void
}

/**
 * 参考 Svelte 的 BtnMerge：收藏按钮与「更多」按钮拼接成一组，仅首尾保留圆角；
 * 缺少其中一个回调时退化为独立按钮。
 */
const SaveButtonGroup = memo(({ disabled, min = false, onSave, onMore }: SaveButtonGroupProps) => {
  const styles = useStyles()
  const t = useI18n()
  const moreBtnRef = useRef<BtnType>(null)

  const handleMorePress = useCallback(() => {
    moreBtnRef.current?.measure((_x, _y, width, height, pageX, pageY) => {
      onMore?.({ x: pageX, y: pageY, width, height })
    })
  }, [onMore])

  // 更多按钮仅含图标，收窄左右内边距使其接近方形，并与相邻按钮等高
  const moreBtnStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.moreBtn, min ? styles.moreBtnMin : null],
    [min, styles.moreBtn, styles.moreBtnMin]
  )

  if (onSave && onMore) {
    return (
      <View style={styles.group}>
        <Button min={min} icon={FavoriteFolderIcon} disabled={disabled} style={styles.groupFirst} onPress={onSave}>
          {t('save_list')}
        </Button>
        <Button
          ref={moreBtnRef}
          min={min}
          icon={MoreIcon}
          disabled={disabled}
          style={[styles.groupLast, moreBtnStyle]}
          onPress={handleMorePress}
          accessibilityLabel={t('btn_more')}
        />
      </View>
    )
  }

  if (onSave) {
    return (
      <Button min={min} icon={FavoriteFolderIcon} disabled={disabled} onPress={onSave}>
        {t('save_list')}
      </Button>
    )
  }

  if (onMore) {
    return (
      <Button
        ref={moreBtnRef}
        min={min}
        icon={MoreIcon}
        disabled={disabled}
        style={moreBtnStyle}
        onPress={handleMorePress}
        accessibilityLabel={t('btn_more')}
      />
    )
  }

  return null
})

SaveButtonGroup.displayName = 'SaveButtonGroup'

export default SaveButtonGroup

const useStyles = createStyleHook({
  group: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupFirst: {
    borderTopLeftRadius: BUTTON_BORDER_RADIUS,
    borderBottomLeftRadius: BUTTON_BORDER_RADIUS,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  groupLast: {
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderTopRightRadius: BUTTON_BORDER_RADIUS,
    borderBottomRightRadius: BUTTON_BORDER_RADIUS,
  },
  moreBtn: {
    paddingHorizontal: 8,
  },
  moreBtnMin: {
    paddingHorizontal: 2.5,
  },
})
