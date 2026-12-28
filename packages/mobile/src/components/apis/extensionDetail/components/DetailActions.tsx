import { memo } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Button from '@/components/base/Button'
import { useI18n } from '@/i18n'

export interface DetailActionsProps {
  installed: boolean
  enabled: boolean
  /** 是否已是最新版本（无新版本时隐藏更新按钮） */
  latest: boolean
  onInstall: () => void | Promise<void>
  onToggleEnable: () => void
  onUninstall: () => void
}

const DetailActions = memo(({ installed, enabled, latest, onInstall, onToggleEnable, onUninstall }: DetailActionsProps) => {
  const styles = useStyles()
  const t = useI18n()

  return (
    <View style={styles.actions}>
      {installed ? (
        <>
          {latest ? null : (
            <Button style={styles.actionBtn} onPress={onInstall}>
              {t('extension__action_update')}
            </Button>
          )}
          <Button style={styles.actionBtn} onPress={onToggleEnable}>
            {enabled ? t('extension__action_disable') : t('extension__action_enable')}
          </Button>
          <Button style={styles.actionBtn} onPress={onUninstall}>
            {t('extension__action_uninstall')}
          </Button>
        </>
      ) : (
        <Button style={styles.actionBtn} onPress={onInstall}>
          {t('extension__action_install')}
        </Button>
      )}
    </View>
  )
})

DetailActions.displayName = 'ExtensionDetailActions'

export default DetailActions

const useStyles = createStyleHook({
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 15,
    marginTop: 10,
  },
  actionBtn: {
    flexGrow: 1,
    minWidth: 70,
  },
})
