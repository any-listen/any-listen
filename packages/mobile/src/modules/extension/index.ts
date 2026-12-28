// import { commandEvent } from '@any-listen/app/modules/command/event'
// import { extensionEvent, extensionState, initExtensionModule } from '@any-listen/app/modules/extension'
// import { musicListEvent } from '@any-listen/app/modules/musicList'
import { DEFAULT_LANG, EXTENSION, STORE_NAMES } from '@any-listen/common/constants'

import { appEvent, appState } from '@/app'
import { commandEvent } from '@/modules/command/event'
import { musicListEvent } from '@/modules/musicLibrary/service'
import { playerEvent } from '@/modules/player/service'
import { joinPath, mkdir } from '@/shared/nativeModules/fileSystem'

import { extensionService } from './service'
import { initExtensionModule, extensionEvent } from './store'
import { extensionState } from './store/state'

const setupExtension = async () => {
  await extensionService.setExtensionState({
    locale: appState.appSetting['common.langId'] ?? DEFAULT_LANG,
    clientType: 'mobile',
    configFilePath: joinPath(extensionState.extensionDir, EXTENSION.configFileName),
    extensionDir: joinPath(extensionState.extensionDir, EXTENSION.extDirName),
    tempDir: joinPath(extensionState.extensionDir, EXTENSION.tempDirName),
    dataDir: joinPath(extensionState.extensionDir, EXTENSION.dataDirName),
    onlineExtensionHost: appState.appSetting['extension.onlineExtensionHost'],
    gHMirrorHosts: appState.appSetting['extension.ghMirrorHosts'],
    enableDebug: appState.appSetting['common.enableDebug'],
  })
  await initExtensionModule()
  await extensionService.startExtensionService()
  await extensionService.loadLocalExtensions()
  await extensionService.startExtensions()
  extensionEvent.setup()
}
export const initExtension = async () => {
  extensionState.extensionDir = joinPath(appState.dataPath, STORE_NAMES.EXTENSION)
  await mkdir(extensionState.extensionDir)
  await setupExtension()

  appEvent.on('updated_config', (keys, setting) => {
    if (keys.includes('extension.onlineExtensionHost')) {
      try {
        void extensionService.updateOnlineExtensionListHost(setting['extension.onlineExtensionHost']!)
      } catch {}
    }
    if (keys.includes('extension.ghMirrorHosts')) {
      try {
        void extensionService.updateGHMirrorHosts(setting['extension.ghMirrorHosts']!)
      } catch {}
    }
    if (keys.includes('common.enableDebug')) {
      try {
        void extensionService.updateEnableDebug(setting['common.enableDebug']!)
      } catch {}
    }
  })
  appEvent.on('locale_change', (locale) => {
    try {
      void extensionService.updateLocale(locale)
    } catch {}
  })
  playerEvent.on('playerEvent', async (event) => {
    try {
      await extensionService.playerEvent(event)
    } catch {}
  })
  playerEvent.on('playListAction', async (action) => {
    try {
      await extensionService.playListAction(action)
    } catch {}
  })
  playerEvent.on('playHistoryListAction', async (action) => {
    try {
      await extensionService.playHistoryListAction(action)
    } catch {}
  })
  musicListEvent.on('listAction', async (action) => {
    try {
      await extensionService.musicListAction(action)
    } catch {}
  })
  commandEvent.register('extensionCommand', async (command, ...args) => {
    return extensionService.executeCommand(command, args)
  })
}

export const loadLocalExtensions = async () => {
  return extensionService.loadLocalExtensions()
}

export const startExtensions = async () => {
  return extensionService.startExtensions()
}

export const downloadAndParseExtension = async (
  url: string,
  manifest?: AnyListen.IPCExtension.RemoteOnlineListItem | AnyListen.IPCExtension.RemoteOnlineDetail
) => {
  return extensionService.downloadAndParseExtension(url, manifest)
}

export const installExtension = async (tempExtension: AnyListen.Extension.Extension) => {
  return extensionService.installExtension(tempExtension)
}

export const updateExtension = async (extension: AnyListen.Extension.Extension) => {
  return extensionService.updateExtension(extension)
}

export const startExtension = async (id: string) => {
  return extensionService.startExtension(id)
}

export const enableExtension = async (id: string) => {
  return extensionService.enableExtension(id)
}

export const disableExtension = async (id: string) => {
  return extensionService.disableExtension(id)
}

export const restartExtension = async (id: string) => {
  return extensionService.restartExtension(id)
}

export const uninstallExtension = async (id: string) => {
  return extensionService.uninstallExtension(id)
}

export const getOnlineExtensionList = async (filter: AnyListen.IPCExtension.OnlineListFilterOptions) => {
  return extensionService.getOnlineExtensionList(filter)
}

export const getOnlineCategories = async () => {
  return extensionService.getOnlineCategories()
}

export const getOnlineTags = async () => {
  return extensionService.getOnlineTags()
}

export const getOnlineExtensionDetail = async (id: string) => {
  return extensionService.getOnlineExtensionDetail(id)
}

export const getLocalExtensionList = async () => {
  return extensionService.getLocalExtensionList()
}

export const restartExtensionHost = async () => {
  // TODO
  // await startExtensionServiceWorker()
  // await setupExtension()
}

export const getExtensionErrorMessage = async () => {
  return extensionState.crashMessage
}

export const getResourceList = async () => {
  return extensionService.getResourceList()
}

export const getNewVersionInfo = async () => {
  return extensionService.getNewVersionInfo()
}

export const getExtensionLastLogs = async (id?: string) => {
  return extensionService.getExtensionLastLogs(id)
}

export const clearExtensionLogs = async (id?: string) => {
  return extensionService.clearExtensionLogs(id)
}

export const getAllExtensionSettings = async () => {
  return extensionService.getAllExtensionSettings()
}

export const getExtensionConfigValues = async (extId: string, fields: string[]) => {
  return extensionService.getExtensionConfigValues(extId, fields)
}

export const updateExtensionSettings = async (extId: string, config: Record<string, unknown>) => {
  return extensionService.updateExtensionSettings(extId, config)
}

type LPA = AnyListen.IPCExtension.ListProviderAction
export const listProviderAction = async <T extends keyof LPA>(
  action: T,
  params: Parameters<LPA[T]>[0]
): Promise<Awaited<ReturnType<LPA[T]>>> => {
  return extensionService.listProviderAction(action, params)
}

export { extensionEvent, extensionState, extensionService }
