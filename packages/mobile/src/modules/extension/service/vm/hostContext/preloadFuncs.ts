import { contextState } from './state'

// export const sendError = (extId: string, error: string) => {
//   const context = getTargetContext(extId)
//   void context.preloadFuncs.error(error)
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

const getTargetContext = (extId: string) => {
  const context = contextState.vmContexts.get(extId)
  if (!context) throw new Error(`context not found: ${extId}`)
  return context
}

export const resourceAction = async <T extends keyof AnyListen.IPCExtension.ResourceAction>(
  action: T,
  params: Parameters<AnyListen.IPCExtension.ResourceAction[T]>[0]
): Promise<Awaited<ReturnType<AnyListen.IPCExtension.ResourceAction[T]>>> => {
  const context = getTargetContext(params.extensionId)
  return context.preloadFuncs.resourceAction(action, params)
}

export const listProviderAction = async <T extends keyof AnyListen.IPCExtension.ListProviderAction>(
  action: T,
  params: Parameters<AnyListen.IPCExtension.ListProviderAction[T]>[0]
): Promise<Awaited<ReturnType<AnyListen.IPCExtension.ListProviderAction[T]>>> => {
  const context = getTargetContext(params.extensionId)
  return context.preloadFuncs.listProviderAction(action, params)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const sendConfigUpdatedEvent = (extId: string, keys: string[], config: Record<string, any>) => {
  const context = getTargetContext(extId)
  void context.preloadFuncs.configurationChanged(keys, config)
}

export const sendIsolateContextMessage = (extId: string, contextId: string, message: string) => {
  const context = getTargetContext(extId)
  void context.preloadFuncs.isolateContextMessage(contextId, message)
}

export const executeCommand = async (extId: string, commandName: string, args: any[]) => {
  const context = getTargetContext(extId)
  return context.preloadFuncs.executeCommand(commandName, args)
}
