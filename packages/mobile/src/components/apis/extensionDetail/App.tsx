import { memo, useCallback } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import BottomSheet from '@/components/base/BottomSheet'
import { useI18n } from '@/i18n'
import { disableExtension, enableExtension, installOrUpdate, uninstallExtension } from '@/viewModules/extension/store/actions'

import Aside from './components/Aside'
import DetailActions from './components/DetailActions'
import DetailBody from './components/DetailBody'
import DetailHeader from './components/DetailHeader'
import DetailTabBar from './components/DetailTabBar'
import { useExtensionDetail } from './hooks/useExtensionDetail'
import { useExtensionDetailModal } from './hooks/useExtensionDetailModal'
import type { ExtensionDetailSource } from './shared'

export interface ExtensionDetailModalProps {
  ext: ExtensionDetailSource
  onClose: () => void
}

const ExtensionDetailModal = memo(({ ext, onClose }: ExtensionDetailModalProps) => {
  const styles = useStyles()
  const t = useI18n()
  const { detailExt, localExt, latest, loadStats, reload } = useExtensionDetail(ext)
  const { visible, infoVisible, tab, setTab, hide, handleVisibleChange, openInfo, handleInfoVisibleChange } =
    useExtensionDetailModal()

  const handleInstall = useCallback(async () => {
    await installOrUpdate(detailExt)
  }, [detailExt])

  const handleToggleEnable = useCallback(() => {
    if (localExt?.enabled) {
      void disableExtension(detailExt.id)
    } else {
      void enableExtension(detailExt.id)
    }
  }, [detailExt.id, localExt?.enabled])

  const handleUninstall = useCallback(() => {
    void uninstallExtension(detailExt.id)
    hide()
  }, [detailExt.id, hide])

  return (
    <>
      <BottomSheet
        visible={visible}
        maxHeightRatio={0.88}
        title={t('extension.detail_title')}
        scrollable={false}
        onVisibleChange={handleVisibleChange}
        onAfterLeave={onClose}
      >
        <View style={styles.container}>
          <DetailHeader ext={detailExt} localExt={localExt} />
          <DetailActions
            installed={localExt != null}
            enabled={localExt?.enabled ?? false}
            latest={latest}
            onInstall={handleInstall}
            onToggleEnable={handleToggleEnable}
            onUninstall={handleUninstall}
          />
          <DetailTabBar value={tab} onChange={setTab} onOpenInfo={openInfo} />
          <DetailBody
            ext={detailExt}
            tab={tab}
            loading={loadStats.loading}
            error={loadStats.error}
            errorMessage={loadStats.errorMessage}
            onReload={reload}
          />
        </View>
      </BottomSheet>

      <BottomSheet
        visible={infoVisible}
        maxHeightRatio={0.6}
        title={t('extension.more_info')}
        onVisibleChange={handleInfoVisibleChange}
        contentStyle={styles.asideContent}
      >
        <Aside ext={detailExt} localExt={localExt} />
      </BottomSheet>
    </>
  )
})

ExtensionDetailModal.displayName = 'ExtensionDetailModal'

export default ExtensionDetailModal

const useStyles = createStyleHook({
  container: {
    flex: 1,
    minHeight: 0,
  },
  asideContent: {
    paddingHorizontal: 15,
    paddingTop: 4,
    paddingBottom: 15,
  },
})
