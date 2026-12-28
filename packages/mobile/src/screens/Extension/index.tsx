import { EXTENSION } from '@any-listen/common/constants'
import { useCallback, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { showNotify } from '@/components/apis/notify'
import PageContent, { useFloatingPadding } from '@/components/common/PageContent'
import { i18n } from '@/i18n'
import { selectFile, type FileType } from '@/shared/nativeModules/fileSystem'
import { installLocalExtension } from '@/viewModules/extension/store/actions'

import ExtensionHeader, { type ExtensionTabItem, useExtensionContentInsets } from './Header'
import InstalledList from './InstalledList'
import OnlineList from './OnlineList'
import type { ExtensionViewType } from './shared'

export default function ExtensionScreen() {
  const styles = useStyles()
  const floatingPadding = useFloatingPadding()
  const contentInsets = useExtensionContentInsets()
  const [activeView, setActiveView] = useState<ExtensionViewType>('installed')

  const handleTabChange = useCallback((item: ExtensionTabItem) => {
    requestAnimationFrame(() => {
      setActiveView(item.id)
    })
  }, [])

  const handleInstallLocal = useCallback(async () => {
    try {
      const file: FileType | null = await selectFile({ extTypes: [EXTENSION.pkgExtName] })
      if (!file) return
      await installLocalExtension(file.path)
      showNotify(i18n.t('extension__install_local_success'))
    } catch (error) {
      console.error(error)
      showNotify(i18n.t('extension__install_local_failed', { msg: (error as Error).message }))
    }
  }, [])

  const handleInstallLocalPress = useCallback(() => {
    void handleInstallLocal()
  }, [handleInstallLocal])

  return (
    <PageContent>
      <View style={styles.root}>
        {activeView === 'online' ? (
          <OnlineList topPadding={contentInsets.top} bottomPadding={contentInsets.bottom} />
        ) : (
          <InstalledList type={activeView} topPadding={contentInsets.top} bottomPadding={contentInsets.bottom} />
        )}
        <ExtensionHeader
          value={activeView}
          topOffset={floatingPadding.paddingTop}
          onChange={handleTabChange}
          onInstallLocal={handleInstallLocalPress}
        />
      </View>
    </PageContent>
  )
}

const useStyles = createStyleHook({
  root: {
    flex: 1,
  },
})
