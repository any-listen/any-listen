// import {
//   aesDecrypt,
//   aesEncrypt,
//   md5,
//   rsaDecrypt,
//   rsaEncrypt,
//   sha1,
//   sha256,
//   sha512,
//   randomBytes,
// } from '@/shared/nativeModules/utils'

// const availableEncoding: AnyListen.ExtensionVM.EncryptEncoding[] = ['base64', 'binary', 'utf-8']

export const createCrypto = (extension: AnyListen.Extension.Extension) => {
  return {
    // async aesEncrypt(
    //   mode: AnyListen.ExtensionVM.AES_MODE,
    //   data: Uint8Array | string,
    //   key: Uint8Array | string,
    //   iv: Uint8Array | string
    // ) {
    //   return aesEncrypt(mode, data as string, key as string, iv as string)
    // },
    // async aesDecrypt<T extends AnyListen.ExtensionVM.EncryptEncoding = 'binary'>(
    //   mode: AnyListen.ExtensionVM.AES_MODE,
    //   data: Uint8Array | string,
    //   key: Uint8Array | string,
    //   iv: Uint8Array | string,
    //   encoding?: T
    // ) {
    //   if (encoding && !availableEncoding.includes(encoding)) {
    //     throw new Error(`Unsupported encoding format: ${encoding}`)
    //   }
    //   return (await aesDecrypt(
    //     mode,
    //     data as string,
    //     key as string,
    //     iv as string,
    //     encoding == 'binary' ? 'base64' : encoding
    //   )) as T extends 'binary' ? Uint8Array : string
    // },
    // async rsaEncrypt(mode: AnyListen.ExtensionVM.RSA_PADDING, data: Uint8Array | string, key: Uint8Array | string) {
    //   return rsaEncrypt(mode, data as string, key as string)
    // },
    // async rsaDecrypt<T extends AnyListen.ExtensionVM.EncryptEncoding = 'binary'>(
    //   mode: AnyListen.ExtensionVM.RSA_PADDING,
    //   data: Uint8Array | string,
    //   key: Uint8Array | string,
    //   encoding?: T
    // ) {
    //   if (encoding && !availableEncoding.includes(encoding)) {
    //     throw new Error(`Unsupported encoding format: ${encoding}`)
    //   }
    //   return (await rsaDecrypt(
    //     mode,
    //     data as string,
    //     key as string,
    //     encoding == 'binary' ? 'base64' : encoding
    //   )) as T extends 'binary' ? Uint8Array : string
    // },
    // async md5(data: Uint8Array | string) {
    //   if (typeof data != 'string') data = new Uint8Array(data)
    //   return md5(data as string)
    // },
    // async sha1(data: Uint8Array | string) {
    //   if (typeof data != 'string') data = new Uint8Array(data)
    //   return sha1(data as string)
    // },
    // async sha256(data: Uint8Array | string) {
    //   if (typeof data != 'string') data = new Uint8Array(data)
    //   return sha256(data as string)
    // },
    // async sha512(data: Uint8Array | string) {
    //   if (typeof data != 'string') data = new Uint8Array(data)
    //   return sha512(data as string)
    // },
    // async randomBytes(size: number) {
    //   return randomBytes(size)
    // },
  } as unknown as Pick<
    AnyListen.IPCExtension.PreloadIPCActions,
    'aesEncrypt' | 'aesDecrypt' | 'rsaEncrypt' | 'rsaDecrypt' | 'md5' | 'sha1' | 'sha256' | 'sha512' | 'randomBytes'
  >
}
