import { appEvent } from '@/app'
import { showSimpleModal } from '@/components/apis/dialog'
import { showNotify } from '@/components/apis/notify'
import { showUpdateModal } from '@/components/apis/updateModal'
import { i18n } from '@/i18n'

import { settingState } from '../setting/store/state'
import {
  getCurrentVersionInfo,
  ignoreFailTip,
  initCurrentVersionInfo,
  isIgnoreFailTip,
  registerRemoteActions,
} from './store/actions'
import { versionEvent } from './store/event'

const init = async () => {
  const info = await getCurrentVersionInfo()
  // console.log(info)
  initCurrentVersionInfo(info)
}

export const initVersion = () => {
  appEvent.on('inited', () => {
    registerRemoteActions()

    versionEvent.on('new_version_available', (newVersion, ignoreVersion) => {
      const latestVersion =
        newVersion?.beta?.length && settingState.setting['common.allowPreRelease']
          ? newVersion.beta[0].version
          : newVersion?.version
      if (latestVersion == ignoreVersion) return
      showUpdateModal()
    })

    versionEvent.on('downloaded', () => {
      showUpdateModal()
    })

    versionEvent.on('error', async (preStatus, message) => {
      if (preStatus == 'downloading') {
        showNotify(i18n.t('update_download_failed_tip', { msg: message }))
        showUpdateModal()
        if (await isIgnoreFailTip()) return
        setTimeout(() => {
          void showSimpleModal(i18n.t('update_failed_tip')).finally(() => {
            void ignoreFailTip()
          })
        }, 400)
      } else if (preStatus == 'checking') {
        showNotify(i18n.t('update.checking_failed', { msg: message }))
      } else if (preStatus == 'idle') {
        showNotify(i18n.t('update.update_failed', { msg: message }))
      }
    })

    void init()
  })
}
