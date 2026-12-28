import { Platform } from 'react-native'

import { setGHMirrorHosts } from '@/shared/mirrorReuqest'
import { getSupportedAbis } from '@/shared/nativeModules/app'

import { extensionEvent as storeExtensionEvent } from '../store/event'
import { extensionEvent } from './event'
import { executeCommand } from './extensionApis/command'
import { internalExtensionContextState } from './internalExtension/state'
import {
  disableExtension,
  downloadAndParseExtension,
  enableExtension,
  installExtension,
  loadLocalExtensions,
  restartExtension,
  startExtension,
  startExtensions,
  uninstallExtension,
  updateExtension,
  updateExtensionI18nMessages,
  updateExtensionList,
} from './manage'
import {
  getOnlineCategories,
  getOnlineExtensionDetail,
  getOnlineExtensionList,
  getOnlineTags,
  initOnlineList,
} from './onlineExtension'
import { resetI18n } from './onlineExtension/i18n'
import {
  buildExtensionSettings,
  clearExtensionLogs,
  getExtensionConfigValues,
  getExtensionLastLogs,
  updateExtensionSettings,
  updateResourceListThrottle,
} from './shared'
import { extensionState } from './state'
import { listProviderAction, resourceAction, updateI18nMessage, updateLocale } from './vm'

let initialized = false
export const extensionService = {
  downloadAndParseExtension,
  installExtension,
  loadLocalExtensions,
  startExtension,
  startExtensions,
  enableExtension,
  disableExtension,
  restartExtension,
  uninstallExtension,
  updateExtension,
  async setExtensionState(state: {
    clientType: AnyListen.ClientType
    locale: AnyListen.Locale
    configFilePath: string
    extensionDir: string
    dataDir: string
    tempDir: string
    onlineExtensionHost: string
    gHMirrorHosts: string
    enableDebug: boolean
  }) {
    extensionState.locale = state.locale
    extensionState.clientType = state.clientType
    extensionState.configFilePath = state.configFilePath
    extensionState.extensionDir = state.extensionDir
    extensionState.dataDir = state.dataDir
    extensionState.tempDir = state.tempDir
    extensionState.onlineExtensionHost = state.onlineExtensionHost
    extensionState.enableDebug = state.enableDebug

    setGHMirrorHosts(state.gHMirrorHosts)
  },
  async startExtensionService() {
    if (initialized) return
    initialized = true
    extensionState.platform = Platform.OS
    extensionState.arch = (await getSupportedAbis())[0]

    // console.log('object', remote.ini())
    extensionEvent.on('extensionEvent', (action: AnyListen.IPCExtension.EventExtension) => {
      storeExtensionEvent.extensionEvent(action)
    })
    extensionEvent.on('loaded', () => {
      updateResourceListThrottle()
    })
    extensionEvent.on('stopped', () => {
      updateResourceListThrottle()
    })
    extensionEvent.on('listAdd', () => {
      extensionState.extensionSettings = null
    })
    extensionEvent.on('listRemove', () => {
      extensionState.extensionSettings = null
    })
    extensionEvent.on('listSet', () => {
      extensionState.extensionSettings = null
    })
    extensionEvent.on('listUpdate', () => {
      extensionState.extensionSettings = null
    })
    extensionEvent.on('trustListUpdated', () => {
      void updateExtensionList()
    })

    void initOnlineList()
  },
  async updateLocale(locale: AnyListen.Locale) {
    extensionState.locale = locale
    extensionState.extensionSettings = null
    await updateExtensionI18nMessages()
    updateI18nMessage()
    updateLocale(locale)
    resetI18n()
    extensionEvent.localeChanged(locale)
  },
  async updateOnlineExtensionListHost(host: string) {
    extensionState.onlineExtensionHost = host
  },
  async updateGHMirrorHosts(host: string) {
    setGHMirrorHosts(host)
  },
  async updateEnableDebug(enable: boolean) {
    extensionState.enableDebug = enable
  },
  async getOnlineExtensionList(filter: AnyListen.IPCExtension.OnlineListFilterOptions) {
    return getOnlineExtensionList(filter)
  },
  async getOnlineCategories() {
    return getOnlineCategories()
  },
  async getOnlineTags() {
    return getOnlineTags()
  },
  async getOnlineExtensionDetail(id: string) {
    return getOnlineExtensionDetail(id)
  },
  async getLocalExtensionList() {
    return extensionState.extensions
  },
  async musicListAction(action: AnyListen.IPCList.ActionList) {
    extensionEvent.musicListAction(action)
  },
  async playerEvent(event: AnyListen.IPCPlayer.PlayerEvent) {
    extensionEvent.playerEvent(event)
  },
  async playListAction(action: AnyListen.IPCPlayer.PlayListAction) {
    extensionEvent.playListAction(action)
  },
  async playHistoryListAction(action: AnyListen.IPCPlayer.PlayHistoryListAction) {
    extensionEvent.playHistoryListAction(action)
  },
  async getResourceList() {
    return extensionState.resourceList
  },
  async getNewVersionInfo() {
    return extensionState.newExtensionVersions
  },
  async getExtensionLastLogs(extId?: string) {
    return getExtensionLastLogs(extId)
  },
  async clearExtensionLogs(extId?: string) {
    await clearExtensionLogs(extId)
  },
  async getAllExtensionSettings() {
    return buildExtensionSettings()
  },
  async getExtensionConfigValues(extId: string, fields: string[]) {
    return getExtensionConfigValues(extId, fields)
  },
  async updateExtensionSettings(extId: string, config: Record<string, unknown>) {
    await updateExtensionSettings(extId, config)
  },
  // async resourceAction(extId: string, config: Record<string, unknown>) {
  //   await updateExtensionSettings(extId, config)
  // },
  async resourceAction<T extends keyof AnyListen.IPCExtension.ResourceAction>(
    action: T,
    params: Parameters<AnyListen.IPCExtension.ResourceAction[T]>[0]
  ): Promise<Awaited<ReturnType<AnyListen.IPCExtension.ResourceAction[T]>>> {
    const context = internalExtensionContextState.contexts.get(params.extensionId)
    if (context) return context.context.resourceAction!(action, params)
    return resourceAction(action, params)
  },
  async listProviderAction<T extends keyof AnyListen.IPCExtension.ListProviderAction>(
    action: T,
    params: Parameters<AnyListen.IPCExtension.ListProviderAction[T]>[0]
  ): Promise<Awaited<ReturnType<AnyListen.IPCExtension.ListProviderAction[T]>>> {
    const context = internalExtensionContextState.contexts.get(params.extensionId)
    if (context) return context.context.listProviderAction!(action, params)
    return listProviderAction(action, params)
  },
  async executeCommand(commandName: string, args: unknown[]) {
    return executeCommand(commandName, args)
  },
  // clientConnected(id: string) {
  //   extensionEvent.clientConnected(id)
  // },
  // clientDisconnected(id: string) {
  //   extensionEvent.clientDisconnected(id)
  // },
} as const
