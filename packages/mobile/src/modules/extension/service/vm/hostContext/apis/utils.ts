export const createUtils = (extension: AnyListen.Extension.Extension) => {
  return {} as unknown as Pick<AnyListen.IPCExtension.PreloadIPCActions, 'deflate' | 'inflate' | 'gzip' | 'gunzip'>
}
