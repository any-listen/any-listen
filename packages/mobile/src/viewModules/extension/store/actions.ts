import { showNotify } from '@/components/apis/notify'
import { i18n } from '@/i18n'

import * as commit from './commit'
import {
  downloadAndParseExtension,
  getOnlineExtensionList as getOnlineExtensionListRemote,
  installExtension,
  updateExtension,
} from './remoteAction'
import { extensionState } from './state'

export const getOnlineExtensionList = async (force = false) => {
  if (!force && extensionState.onlineExtensionList.length) return
  // TODO
  const t = performance.now()
  let { list } = await getOnlineExtensionListRemote({ page: 1, limit: 1000 })
  commit.setOnlineExtension(list)
  const cost = performance.now() - t
  console.log(`get online extension list cost: ${cost}ms`)
  if (cost < 1000) {
    list = await getOnlineExtensionListRemote({ page: 1, limit: 1000, skipCache: true }).then((res) => res.list)
    commit.setOnlineExtension(list)
  }
}

export const setNewVersionInfo = (info: AnyListen.IPCExtension.EventVersionInfoUpdated) => {
  commit.setNewVersionInfo(info)
}

export const getTargetOnlineExtension = async (id: string) => {
  if (!extensionState.onlineExtensionList.length) await getOnlineExtensionList()
  return extensionState.onlineExtensionList.find((ext) => ext.id === id)
}

const install = async (
  ext: AnyListen.IPCExtension.RemoteOnlineDetail | AnyListen.IPCExtension.OnlineListItem,
  update = false
) => {
  try {
    const tempExt = await downloadAndParseExtension(ext.download_url, ext)
    if (update) {
      await updateExtension(tempExt)
    } else {
      await installExtension(tempExt)
    }
  } catch (error) {
    console.error('Failed to install extension:', error)
    showNotify(i18n.t('extension.install_failed', { name: ext.name, err: (error as Error).message }))
    return
  }
  showNotify(i18n.t('extension.install_success', { name: ext.name }))
}

/**
 * 安装或更新在线扩展，效果与 view-main 中的同名操作一致
 */
export const installOrUpdate = async (
  ext: AnyListen.Extension.Extension | AnyListen.IPCExtension.OnlineListItem | AnyListen.IPCExtension.RemoteOnlineDetail
) => {
  const targetExt = 'installed' in ext ? ext : await getTargetOnlineExtension(ext.id)
  if (!targetExt) {
    showNotify(i18n.t('extension.install_failed', { name: ext.name, err: i18n.t('extension.not_found_in_online') }))
    return
  }
  await install(targetExt, targetExt.installed)
}

/**
 * 从本地安装包（.alix）安装或更新扩展
 */
export const installLocalExtension = async (path: string) => {
  const info = await downloadAndParseExtension(path)
  const targetExt = extensionState.extensionList.find((ext) => ext.id === info.id)
  if (targetExt) {
    if (targetExt.publicKey !== info.publicKey) {
      throw new Error(i18n.t('extension.install_local_failed.public_key_not_match'))
    }
    await updateExtension(info)
  } else {
    await installExtension(info)
  }
}

export {
  disableExtension,
  downloadAndParseExtension,
  enableExtension,
  getAllExtensionSettings,
  getExtensionConfigValues,
  getExtensionErrorMessage,
  getExtensionList,
  getResourceList,
  getNewVersionInfo,
  installExtension,
  listProviderAction,
  registerRemoteExtensionEvent,
  restartExtension,
  restartExtensionHost,
  startExtension,
  uninstallExtension,
  getOnlineExtensionDetail,
  updateExtension,
  updateExtensionSettings,
} from './remoteAction'

export { setCrash, setList, setResourceList } from './commit'
