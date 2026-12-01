export interface VMState {
  extension: AnyListen.Extension.Extension
  key: string
  vmContext: AnyListen.ExtensionVM.VMContext
  preloadFuncs: AnyListen.PreloadFuncs
  unsubscribeEvents: Array<() => void>
  logcat: (info: AnyListen.Extension.LogInfo) => void
  handleTimeout: (id: string) => void
}

export const contextState = {
  vmContexts: new Map<string, VMState>(),
}
