import { EXTENSION } from '@any-listen/common/constants'
import {
  createContext as createQuickJsContext,
  destroyContext as destroyQuickJsContext,
  postMessageInContext,
} from '@any-listen/react-native-quickjs'
import { createMessage2Call } from 'message2call'

import { createSimpleLogcat } from '@/modules/logs'
import { randomUUID } from '@/shared/nativeModules/utils'

import { createExposeObject } from './apis/exposeFuncs'
import { contextState } from './state'

const creating = new Set<string>()

export const createContext = async (extension: AnyListen.Extension.Extension) => {
  if (creating.has(extension.id)) throw new Error(`Extension VM already being created: ${extension.id}`)
  creating.add(extension.id)
  try {
    const key = await randomUUID()
    const id = extension.id
    const vmContextId = await createQuickJsContext({ preload: 'script/extension-preload.js' })

    const logcat = await createSimpleLogcat(extension.dataDirectory, EXTENSION.logFileName)
    const exposeObj = createExposeObject(extension, logcat)
    const msg2call = createMessage2Call<AnyListen.PreloadFuncs>({
      exposeObj,
      isSendErrorStack: true,
      timeout: 0,
      async sendMessage(data: unknown) {
        await postMessageInContext(vmContextId, JSON.stringify([key, data]))
      },
    })

    const vmContextInfo = {
      extension,
      key,
      vmContextId,
      preloadFuncs: msg2call.remote,
      destroyed: false,
      unsubscribeEvents: [
        () => {
          msg2call.destroy()
        },
      ],
      logcat: exposeObj.logcat,
    }
    contextState.vmContexts.set(id, vmContextInfo)
    contextState.vmContextsById.set(vmContextId, (message) => {
      const [_key, msg] = JSON.parse(message)
      if (_key !== key) return
      msg2call.message(msg)
    })
    return vmContextInfo
  } finally {
    creating.delete(extension.id)
  }
}

export const destroyContext = async (id: string) => {
  const vmState = contextState.vmContexts.get(id)
  if (!vmState) return
  await destroyQuickJsContext(vmState.vmContextId).catch(() => {})
  for (const unsub of vmState.unsubscribeEvents) unsub()
  contextState.vmContexts.delete(id)
  contextState.vmContextsById.delete(vmState.vmContextId)
}
