import vm from 'node:vm'

import { EXTENSION } from '@any-listen/common/constants'
import { randomUUID } from '@any-listen/nodejs'
import { createSimpleLogcat } from '@any-listen/nodejs/logs'
import { createMessage2Call } from 'message2call'

import { createExposeObject } from './apis/exposeFuncs'
import { clearExtensionTimeout, clear_timeout, set_timeout } from './hostFuncs'
import { contextState } from './state'

export const createContext = async (extension: AnyListen.Extension.Extension) => {
  const key = randomUUID()
  const id = extension.id

  let sendMessage: ((key: string, data: unknown) => void) | undefined
  let handleTimeout: ((id: string) => void) | undefined

  const logcat = await createSimpleLogcat(extension.dataDirectory, EXTENSION.logFileName)
  const exposeObj = createExposeObject(extension, logcat)
  const msg2call = createMessage2Call<AnyListen.PreloadFuncs>({
    exposeObj,
    isSendErrorStack: true,
    timeout: 0,
    sendMessage(data: unknown) {
      // console.log('sendMessage', data)
      sendMessage?.(key, data)
    },
  })

  const context: AnyListen.ExtensionVM.VMContext = {
    onmessage: (_key, handler) => {
      if (key !== _key) throw new Error('host call illegal')
      sendMessage = handler
    },
    postmessage: (_key, data) => {
      if (key !== _key) throw new Error('host call illegal')
      msg2call.message(data)
    },
    vmFeature: {
      timer: {
        set_timeout(tid, type, ms) {
          set_timeout(id, tid, type, ms, () => {
            handleTimeout?.(tid)
          })
        },
        clear_timeout(tid) {
          clear_timeout(id, tid)
        },
        ontrigger_timeout(handler) {
          handleTimeout = handler
        },
      },
    },
  }
  const vmContext = vm.createContext(context, {
    codeGeneration: {
      strings: false,
      wasm: false,
    },
  }) as AnyListen.ExtensionVM.VMContext
  const vmContextInfo = {
    extension,
    key,
    vmContext,
    preloadFuncs: msg2call.remote,
    unsubscribeEvents: [
      () => {
        msg2call.destroy()
      },
    ],
    logcat: exposeObj.logcat,
    handleTimeout: (id: string) => {
      handleTimeout?.(id)
    },
  }
  contextState.vmContexts.set(id, vmContextInfo)
  return vmContextInfo
}

export const destroyContext = async (id: string) => {
  clearExtensionTimeout(id)
  const vmState = contextState.vmContexts.get(id)
  if (!vmState) return
  for (const unsub of vmState.unsubscribeEvents) unsub()
  contextState.vmContexts.delete(id)
}
