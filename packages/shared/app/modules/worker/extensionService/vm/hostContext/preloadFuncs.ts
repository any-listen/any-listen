import { contextState } from './state'

export const triggerTimeout = (extId: string, id: number) => {
  const vmContext = contextState.vmContexts.get(extId)
  if (!vmContext) throw new Error('extension not found')
  void vmContext.preloadFuncs.triggerTimeout(id)
}

// export const sendError = (extId: string, error: string) => {
//   callPreload(extId, 'error', error)
// }

export const updateLocale = (locale: AnyListen.Locale) => {
  for (const context of contextState.vmContexts.values()) {
    void context.preloadFuncs.updateLocale(locale)
  }
}

export const updateI18nMessage = () => {
  for (const context of contextState.vmContexts.values()) {
    void context.preloadFuncs.updateI18nMessage(context.extension.i18nMessages)
  }
}

// export const clientConnected = (id: string) => {
//   for (const context of contextState.vmContexts.values()) {
//     void context.preloadFuncs.clientConnectAction(id, true)
//   }
// }

// export const clientDisconnected = (id: string) => {
//   for (const context of contextState.vmContexts.values()) {
//     void context.preloadFuncs.clientConnectAction(id, false)
//   }
// }

export const resourceAction = async <T extends keyof AnyListen.IPCExtension.ResourceAction>(
  action: T,
  params: Parameters<AnyListen.IPCExtension.ResourceAction[T]>[0]
): Promise<Awaited<ReturnType<AnyListen.IPCExtension.ResourceAction[T]>>> => {
  const vmContext = contextState.vmContexts.get(params.extensionId)
  if (!vmContext) throw new Error('extension not found')
  return vmContext.preloadFuncs.resourceAction(action, params)
}

export const listProviderAction = async <T extends keyof AnyListen.IPCExtension.ListProviderAction>(
  action: T,
  params: Parameters<AnyListen.IPCExtension.ListProviderAction[T]>[0]
): Promise<Awaited<ReturnType<AnyListen.IPCExtension.ListProviderAction[T]>>> => {
  const vmContext = contextState.vmContexts.get(params.extensionId)
  if (!vmContext) throw new Error('extension not found')
  return vmContext.preloadFuncs.listProviderAction(action, params)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const sendConfigUpdatedEvent = (extId: string, keys: string[], config: Record<string, any>) => {
  const targetContext = contextState.vmContexts.get(extId)
  if (!targetContext) throw new Error(`context not found: ${extId}`)
  void targetContext.preloadFuncs.configurationChanged(keys, config)
}

export const sendIsolateContextMessage = (extId: string, contextId: string, message: string) => {
  const targetContext = contextState.vmContexts.get(extId)
  if (!targetContext) throw new Error(`context not found: ${extId}`)
  void targetContext.preloadFuncs.isolateContextMessage(contextId, message)
}

export const executeCommand = async (extId: string, commandName: string, args: any[]) => {
  const targetContext = contextState.vmContexts.get(extId)
  if (!targetContext) throw new Error(`context not found: ${extId}`)
  return targetContext.preloadFuncs.executeCommand(commandName, args)
}
