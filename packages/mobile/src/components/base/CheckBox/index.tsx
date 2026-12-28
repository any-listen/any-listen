import { memo, useCallback, useMemo, type ReactNode } from 'react'
import { TouchableOpacity, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Help from '@/assets/svgs/help.svg'
import { showSimpleConfirmModal } from '@/components/apis/dialog'
import { i18n } from '@/i18n'
import { useColors } from '@/viewModules/theme/reactive'

import Icon from '../Icon'
import Text from '../Text'
import Checkbox from './Checkbox'

export interface CheckBoxProps {
  check: boolean
  label?: string
  children?: ReactNode
  onChange: (check: boolean) => void
  disabled?: boolean
  /**
   * 为 true 时，勾选后不可取消勾选
   */
  need?: boolean
  size?: number
  marginRight?: number
  marginBottom?: number

  helpTitle?: string
  helpDesc?: string
}

const CheckBox = ({
  check,
  label,
  children,
  onChange,
  helpTitle,
  helpDesc,
  disabled = false,
  need = false,
  size = 1,
  marginRight,
  marginBottom,
}: CheckBoxProps) => {
  const styles = useStyles()
  const colors = useColors()

  const isDisabled = disabled || (need && check)

  const tintColors = useMemo(
    () =>
      disabled
        ? {
            true: colors['--color-primary-alpha-600'],
            false: colors['--color-450'],
          }
        : {
            true: colors['--color-primary'],
            false: colors['--color-600'],
          },
    [colors, disabled]
  )

  const handleToggle = useCallback(() => {
    if (isDisabled) return
    onChange(!check)
  }, [isDisabled, onChange, check])

  const handleShowHelp = useCallback(() => {
    void showSimpleConfirmModal((helpDesc ?? helpTitle)!, {
      title: !helpDesc && helpTitle ? '' : helpTitle,
      confirmBtn: i18n.t('btn_ok'),
    })
  }, [helpTitle, helpDesc])

  const contentStyle = useMemo(
    () => [styles.content, marginRight != null && { marginRight }, marginBottom != null && { marginBottom }],
    [styles.content, marginRight, marginBottom]
  )

  const hasHelp = !!(helpTitle ?? helpDesc)

  return (
    <View style={contentStyle}>
      <Checkbox
        status={check ? 'checked' : 'unchecked'}
        disabled={isDisabled}
        onPress={handleToggle}
        tintColors={tintColors}
        size={size}
      />
      <TouchableOpacity style={styles.label} activeOpacity={0.3} onPress={handleToggle} disabled={isDisabled}>
        {label ? (
          <Text color={disabled ? colors['--color-500'] : undefined} size={15 * size}>
            {label}
          </Text>
        ) : (
          children
        )}
      </TouchableOpacity>
      {hasHelp ? (
        <TouchableOpacity style={styles.helpBtn} onPress={handleShowHelp}>
          <Icon size={18 * size} icon={Help} />
        </TouchableOpacity>
      ) : null}
    </View>
  )
}

export default memo(CheckBox)

const useStyles = createStyleHook({
  content: {
    flexGrow: 0,
    flexShrink: 1,
    // marginRight: 15,
    alignItems: 'center',
    flexDirection: 'row',
    // backgroundColor: 'rgba(0,0,0,0.2)',
    gap: 4,
  },
  label: {
    flexGrow: 0,
    flexShrink: 1,
  },
  helpBtn: {
    // backgroundColor: 'rgba(0, 0, 0, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
})
