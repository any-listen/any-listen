export const createDataConverter = (extension: AnyListen.Extension.Extension) => {
  return {} as unknown as Pick<AnyListen.IPCExtension.PreloadIPCActions, 'dataConverterBinary' | 'dataConverterString'>
}
