import { createProxy, writeProxyCache } from '@/modules/proxyServer'

export const createMusicUtils = (extension: AnyListen.Extension.Extension) => {
  return {
    async createProxyUrl(url: string, options?: AnyListen.IPCExtension.RequestOptions, cacheEnabled?: boolean): Promise<string> {
      options ??= {}
      cacheEnabled ??= false
      return createProxy(url, options, cacheEnabled)
    },
    async writeProxyCache(url: string, data: string, encoding?: 'utf-8' | 'base64'): Promise<string> {
      encoding ??= 'base64'
      return writeProxyCache(url, data, encoding)
    },
  } as const
}
