import { memo, useCallback, useMemo } from 'react'

import SettingsIcon from '@/assets/svgs/settings.svg'
import Button from '@/components/base/Button'
import Menu, { type MenuItem, type MenuList } from '@/components/base/Menu'
import { useI18n } from '@/i18n'
import { createStyle } from '@/shared/tools'
import { disableExtension, enableExtension, uninstallExtension } from '@/viewModules/extension/store/actions'

type ActionType = 'toggle' | 'uninstall'

export interface ExtensionActionMenuTarget {
  id: string
  enabled: boolean
  name: string
}

export const ExtensionActionMenuTrigger = memo(({ onPress }: { onPress: () => void }) => {
  const t = useI18n()

  return (
    <Button
      icon={SettingsIcon}
      link
      hitSlop={10}
      style={styles.trigger}
      accessibilityLabel={t('extension__actions')}
      onPress={onPress}
    />
  )
})

ExtensionActionMenuTrigger.displayName = 'ExtensionActionMenuTrigger'

export interface ExtensionActionMenuProps {
  ext: ExtensionActionMenuTarget
  visible: boolean
  onVisibleChange: (visible: boolean) => void
}

const ExtensionActionMenu = memo(({ ext, visible, onVisibleChange }: ExtensionActionMenuProps) => {
  const t = useI18n()

  const menus = useMemo<MenuList<ActionType>>(
    () => [
      {
        action: 'toggle',
        label: ext.enabled ? t('extension__action_disable') : t('extension__action_enable'),
      },
      { action: 'uninstall', label: t('extension__action_uninstall'), colorKey: '--color-font-error' },
    ],
    [ext.enabled, t]
  )

  const handleClick = useCallback(
    (item: MenuItem<ActionType>) => {
      if (item.action === 'toggle') {
        if (ext.enabled) void disableExtension(ext.id)
        else void enableExtension(ext.id)
        return
      }
      void uninstallExtension(ext.id)
    },
    [ext.enabled, ext.id]
  )

  return <Menu visible={visible} title={ext.name} menus={menus} onClick={handleClick} onVisibleChange={onVisibleChange} />
})

ExtensionActionMenu.displayName = 'ExtensionActionMenu'

export default ExtensionActionMenu

const styles = createStyle({
  trigger: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
