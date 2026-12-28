import { hostContext } from './state'

const transformFuncs = {
  aesEncrypt: async (mode, data, key, iv) => {
    return hostContext.utils.utils!.aesEncrypt(mode, data, key, iv)
  },
  aesDecrypt: async (mode, data, key, iv, encoding) => {
    return hostContext.utils.utils!.aesDecrypt(mode, data, key, iv, encoding)
  },
  rsaEncrypt: async (mode, data, key) => {
    return hostContext.utils.utils!.rsaEncrypt(mode, data, key)
  },
  rsaDecrypt: async (mode, data, key, encoding) => {
    return hostContext.utils.utils!.rsaDecrypt(mode, data, key, encoding)
  },
  md5: async (data) => {
    return hostContext.utils.utils!.md5(data)
  },
  sha1: async (data) => {
    return hostContext.utils.utils!.sha1(data)
  },
  sha256: async (data) => {
    return hostContext.utils.utils!.sha256(data)
  },
  sha512: async (data) => {
    return hostContext.utils.utils!.sha512(data)
  },
  randomBytes: async (size) => {
    return hostContext.utils.utils!.randomBytes(size)
  },
  deflate: async (data, encoding, options) => {
    return hostContext.utils.utils!.deflate(data, encoding, options)
  },
  inflate: async (data, encoding, options) => {
    return hostContext.utils.utils!.inflate(data, encoding, options)
  },
  gzip: async (data, encoding, options) => {
    return hostContext.utils.utils!.gzip(data, encoding, options)
  },
  gunzip: async (data, encoding, options) => {
    return hostContext.utils.utils!.gunzip(data, encoding, options)
  },
  dataConverterBinary: async (input, toEncoding) => {
    return hostContext.utils.utils!.dataConverterBinary(input, toEncoding)
  },
  dataConverterString: async (input, fromEncoding, toEncoding) => {
    return hostContext.utils.utils!.dataConverterString(input, fromEncoding, toEncoding)
  },
  iconvDecode: async (data, encoding) => {
    return hostContext.utils.utils!.iconvDecode(data, encoding)
  },
  iconvEncode: async (data, encoding) => {
    return hostContext.utils.utils!.iconvEncode(data, encoding)
  },
  request: (async (url, options) => {
    const resp = await rawHostFuncs.request(url, options)
    if (options?.needRaw) {
      resp.raw = hostContext.utils.utils!.dataConverterString(resp.raw as unknown as string, 'base64', 'binary')
    }
    return resp
  }) as AnyListen.IPCExtension.PreloadIPCActions['request'],
} satisfies Partial<AnyListen.IPCExtension.PreloadIPCActions>

let rawHostFuncs: AnyListen.HostFuncs
export const warpHostFuncs = (hostFuncs: AnyListen.HostFuncs) => {
  rawHostFuncs = hostFuncs
  return new Proxy(hostFuncs, {
    get(target, prop) {
      if (prop in transformFuncs) return transformFuncs[prop as keyof typeof transformFuncs]
      return target[prop as keyof AnyListen.IPCExtension.PreloadIPCActions]
    },
  })
}
