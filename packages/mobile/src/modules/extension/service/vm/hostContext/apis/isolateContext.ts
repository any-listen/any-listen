import { generateId } from '@any-listen/common/common'
import { EXTENSION } from '@any-listen/common/constants'
import {
  createContext as createQuickJsContext,
  destroyContext as destroyQuickJsContext,
  postMessageInContext,
  runInContext,
} from '@any-listen/react-native-quickjs'

import { joinPath, normalizePath, readFile, sep } from '@/shared/nativeModules/fileSystem'

import { sendIsolateContextMessage } from '../preloadFuncs'
import { contextState } from '../state'

const handleCreateIsolateFuncs = (extension: AnyListen.Extension.Extension) => {
  const MAX_ISOLATE_CONTEXTS = 5

  const DIR_PREFIXES = [EXTENSION.storageDirPrefix, EXTENSION.extensionDirPrefix] as const
  const isolateContexts = new Map<string, string>()
  const getIsolateContextInfo = (contextId: string) => {
    const contextInfo = isolateContexts.get(contextId)
    if (!contextInfo) {
      throw new Error(`Isolate context with id ${contextId} not found for extension ${extension.id}`)
    }
    return contextInfo
  }
  let isListeningDestroyedEvent = false
  const onExtensionDestroyed = () => {
    for (const context of isolateContexts.values()) {
      void destroyQuickJsContext(context)
      contextState.vmContextsById.delete(context)
    }
    isolateContexts.clear()
  }
  const listenDestroyedEvent = () => {
    if (isListeningDestroyedEvent) return
    isListeningDestroyedEvent = true
    const vmState = contextState.vmContexts.get(extension.id)
    if (!vmState) return
    vmState.unsubscribeEvents.push(onExtensionDestroyed)
  }
  return {
    async createIsolateContext() {
      if (isolateContexts.size >= MAX_ISOLATE_CONTEXTS) {
        throw new Error(`Maximum number of isolate contexts (${MAX_ISOLATE_CONTEXTS}) reached for extension ${extension.id}`)
      }
      listenDestroyedEvent()
      const id = generateId()
      const context = await createQuickJsContext({
        codeGeneration: {
          strings: false,
        },
        feature: {
          timer: true,
          utils: false,
        },
      })
      await runInContext(
        context,
        `
          (() => {
            const utils = globalThis.vmFeature
            const localOnMessage = globalThis.onmessage
            const localPostMessage = globalThis.postmessage
            delete globalThis.vmFeature
            delete globalThis.onmessage
            delete globalThis.postmessage

            const timeouts = new Map()
            const generateId = () => {
              return Math.random().toString(36).slice(3) + Math.random().toString(36).slice(2)
            }
            const createTimeout = (type, callback, ms, args) => {
              if (typeof callback !== 'function') throw new Error('callback required a function')
              if (typeof ms !== 'number') throw new Error('timeout required a number')
              if (timeouts.size > 1000) throw new Error('max timeout reached')
              if (ms < 0) ms = 0
              else if (ms > 0x7fffffff) ms = 0x7fffffff
              const id = generateId()
              timeouts.set(id, [
                type,
                (...args) => {
                  callback(...args)
                },
                args,
              ])
              utils.timer.set_timeout(id, type, ms)
              return id
            }
            const clear_timeout = (id) => {
              const tagret = timeouts.get(id)
              if (!tagret) return
              timeouts.delete(id)
              utils.timer.clear_timeout(id)
            }
            const set_timeout = (callback, ms, ...args) => {
              return createTimeout(0, callback, ms, args)
            }
            const set_interval = (callback, ms, ...args) => {
              return createTimeout(1, callback, ms, args)
            }


            globalThis.postMessage = (message) => {
              localPostMessage(JSON.stringify(message))
            }

            let handleMessage

            globalThis.onmessage = (listener) => {
              if (typeof listener !== 'function') {
                throw new TypeError('onmessage listener must be a function')
              }
              handleMessage = listener
              return () => {
                if (handleMessage === listener) handleMessage = undefined
              }
            }

            localOnMessage((message) => {
              message = JSON.parse(message)
              if (handleMessage) {
                try {
                  handleMessage(message)
                } catch {}
              }
            })
            utils.timer.ontrigger_timeout((id) => {
              const timeout = timeouts.get(id)
              if (timeout) {
                if (timeout[0] === 0) timeouts.delete(id)
                try {
                  timeout[1](...timeout[2])
                } catch {}
              }
            })

            globalThis.setTimeout = set_timeout
            globalThis.setInterval = set_interval
            globalThis.clearTimeout = clear_timeout
            globalThis.clearInterval = clear_timeout
          })()
        `,
        {
          filename: `isolate-${extension.id}.${id}.js`,
        }
      )
      isolateContexts.set(id, context)
      contextState.vmContextsById.set(context, (message) => {
        sendIsolateContextMessage(extension.id, id, message)
      })
      return id
    },
    async sendMessageToIsolateContext(contextId: string, message: string) {
      if (typeof message !== 'string') throw new Error('Illegal message type')
      const context = getIsolateContextInfo(contextId)
      await postMessageInContext(context, message)
    },
    async runInIsolateContext(contextId: string, code: string) {
      const context = getIsolateContextInfo(contextId)
      await runInContext(context, code, {
        filename: `isolate-${extension.id}.${contextId}.js`,
        timeout: 10_000, // or any desired timeout value in milliseconds
      })
    },
    async runFileInIsolateContext(contextId: string, filePath: string) {
      const context = getIsolateContextInfo(contextId)
      const pathMap = {
        [EXTENSION.storageDirPrefix]: joinPath(extension.dataDirectory, EXTENSION.storageDirName),
        [EXTENSION.extensionDirPrefix]: extension.directory,
      } as const
      filePath = normalizePath(filePath)
      let baseDir = ''
      for (const prefix of DIR_PREFIXES) {
        if (filePath.startsWith(`${prefix}/`)) {
          baseDir = pathMap[prefix]
          filePath = joinPath(baseDir, filePath.slice(prefix.length + 1))
          break
        }
      }
      if (!baseDir) {
        baseDir = pathMap[EXTENSION.storageDirPrefix]
        filePath = joinPath(baseDir, filePath)
      }
      const fullPath = normalizePath(filePath)
      if (!fullPath.startsWith(baseDir + sep)) throw new Error('Invalid path')
      await runInContext(context, await readFile(fullPath, 'utf-8'), {
        filename: `isolate-${extension.id}.${contextId}.js`,
        timeout: 10_000,
      })
    },
    async destroyIsolateContext(contextId: string) {
      const context = isolateContexts.get(contextId)
      if (!context) return
      void destroyQuickJsContext(context)
      contextState.vmContextsById.delete(context)
      isolateContexts.delete(contextId)
    },
  } as const
}

export const createIsolateFuncs = (extension: AnyListen.Extension.Extension) => {
  if (!extension.grant.includes('isolate_context')) {
    return {} as unknown as ReturnType<typeof handleCreateIsolateFuncs>
  }
  return handleCreateIsolateFuncs(extension)
}
