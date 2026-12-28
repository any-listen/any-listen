import defaultSetting from '@any-listen/common/defaultSetting'
import { formatExtensionGHMirrorHosts } from '@any-listen/common/tools'
import { memo, useCallback, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Button from '@/components/base/Button'
import Textarea from '@/components/base/Textarea'
import TitleContent from '@/components/material/form/TitleContent'
import { useI18n } from '@/i18n'
import { useSettingValue } from '@/viewModules/setting/reactive'
import { updateSetting } from '@/viewModules/setting/store/action'

const formatVal = (value: string) => (value.length ? `${value}\n` : value)
const defaultVal = defaultSetting['extension.ghMirrorHosts']

const ExtensionGHMirrorHosts = memo(() => {
  const styles = useStyles()
  const t = useI18n()
  const settingValue = useSettingValue('extension.ghMirrorHosts')
  const [value, setValue] = useState(() => formatVal(settingValue))

  const handleSave = useCallback((raw: string) => {
    const newVals = formatExtensionGHMirrorHosts(raw.trim().split('\n')).join('\n')
    void updateSetting({ 'extension.ghMirrorHosts': newVals })
    setValue(formatVal(newVals))
  }, [])

  const handleReset = useCallback(() => {
    setValue(formatVal(defaultVal))
    void updateSetting({ 'extension.ghMirrorHosts': defaultVal })
  }, [])

  return (
    <TitleContent name={t('settings.extension.gh_mirror_hosts')} desc={t('settings.extension.gh_mirror_hosts_desc')}>
      <View style={styles.content}>
        <Textarea value={value} onChangeText={setValue} onchange={handleSave} style={styles.textarea} />
        <View style={styles.actions}>
          <Button min disabled={defaultVal === value.trim()} onPress={handleReset}>
            {t('settings.extension.gh_mirror_hosts_reset')}
          </Button>
        </View>
      </View>
    </TitleContent>
  )
})

ExtensionGHMirrorHosts.displayName = 'ExtensionGHMirrorHosts'

export default ExtensionGHMirrorHosts

const useStyles = createStyleHook({
  content: {
    gap: 8,
  },
  textarea: {
    minHeight: 160,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
})
