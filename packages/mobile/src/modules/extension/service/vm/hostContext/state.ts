export interface VMState {
  extension: AnyListen.Extension.Extension
  key: string
  vmContextId: string
  preloadFuncs: AnyListen.PreloadFuncs
  destroyed: boolean
  unsubscribeEvents: Array<() => void>
  logcat: (info: AnyListen.Extension.LogInfo) => void
}

export const contextState = {
  vmContexts: new Map<string, VMState>(),
  vmContextsById: new Map<string, (message: string) => void>(),
}
