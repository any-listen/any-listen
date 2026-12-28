import { cloneData } from '@any-listen/common/utils'
import { onMessageInContext, runInContext, setupVM as setupQuickJsVM } from '@any-listen/react-native-quickjs'

import { readFile } from '@/shared/nativeModules/fileSystem'

import { extensionEvent } from '../event'
import { extensionState } from '../state'
import { createContext } from './hostContext'
import { contextState, type VMState } from './hostContext/state'

export interface Env {
  clientType: AnyListen.ClientType
  platform: string
  arch: string
  locale: AnyListen.Locale
  i18nMessages: Record<string, string>
  version: string
}

let runtimeSetup: Promise<void> | undefined
let subscription: ReturnType<typeof onMessageInContext> | undefined

const setupVM = async () => {
  await (runtimeSetup ??= setupQuickJsVM({
    context: {
      codeGeneration: { strings: false },
      preloadIsAsset: true,
      feature: { timer: true, utils: true },
    },
  }).catch((error: unknown) => {
    runtimeSetup = undefined
    throw error
  }))
  subscription ??= onMessageInContext((id, message) => {
    const targetCtxMessage = contextState.vmContextsById.get(id)
    if (!targetCtxMessage) return
    try {
      targetCtxMessage(message)
    } catch {}
  })
}

export const createVmConetxt = async (extension: AnyListen.Extension.Extension): Promise<VMState> => {
  await setupVM()
  return createContext(extension)
}

export const setupVmContext = async (vmState: VMState): Promise<void> => {
  if (vmState.destroyed) throw new Error('Extension VM context has been destroyed')
  await runInContext(
    vmState.vmContextId,
    `globalThis.env_setup('${vmState.key}', ${JSON.stringify({
      id: vmState.extension.id,
      name: vmState.extension.name,
      description: vmState.extension.description,
      version: vmState.extension.version,
      author: vmState.extension.author,
      homepage: vmState.extension.homepage,
      grant: vmState.extension.grant,
      publicKey: vmState.extension.publicKey,
    } satisfies AnyListen.ExtensionVM.Extension)}, ${JSON.stringify({
      clientType: extensionState.clientType,
      platform: extensionState.platform,
      arch: extensionState.arch,
      locale: extensionState.locale,
      version: extensionState.version,
      i18nMessages: vmState.extension.i18nMessages,
    } satisfies Env)})`,
    { filename: 'env-setup.js' }
  )
  for (const grant of vmState.extension.grant) {
    switch (grant) {
      case 'music_list':
        vmState.unsubscribeEvents.push(
          extensionEvent.on('musicListAction', (action: AnyListen.IPCList.ActionList) => {
            void vmState.preloadFuncs.musicListAction(cloneData(action))
          })
        )
        break
      case 'player':
        vmState.unsubscribeEvents.push(
          extensionEvent.on('playerEvent', (event: AnyListen.IPCPlayer.PlayerEvent) => {
            void vmState.preloadFuncs.playerEvent(cloneData(event))
          })
        )
        vmState.unsubscribeEvents.push(
          extensionEvent.on('playListAction', (action: AnyListen.IPCPlayer.PlayListAction) => {
            void vmState.preloadFuncs.playListAction(cloneData(action))
          })
        )
        vmState.unsubscribeEvents.push(
          extensionEvent.on('playHistoryListAction', (action: AnyListen.IPCPlayer.PlayHistoryListAction) => {
            void vmState.preloadFuncs.playHistoryListAction(cloneData(action))
          })
        )
        break
      default:
        break
    }
  }
}

export const runExtension = async (vmState: VMState): Promise<number> => {
  const code = await readFile(vmState.extension.enter, 'utf-8')
  const runStartTime = performance.now()
  await runInContext(vmState.vmContextId, code, {
    filename: vmState.extension.enter,
    timeout: 5_000,
  })
  return Math.round(performance.now() - runStartTime)
}

export { destroyContext } from './hostContext'
export { listProviderAction, resourceAction, updateI18nMessage, updateLocale } from './hostContext/preloadFuncs'
