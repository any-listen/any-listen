import { hostContext } from '@/host/state'

const availableEncodings = ['utf-8', 'base64'] as const
export const musicUtils: AnyListen_API.MusicUtils = {
  async createProxyUrl(url: string, options?: AnyListen_API.RequestOptions, enabledCache?: boolean) {
    return hostContext.hostFuncs.createProxyUrl(url, options, enabledCache)
  },
  async writeProxyCache(fileName: string, data: string, encoding?: 'utf-8' | 'base64') {
    if (encoding && !availableEncodings.includes(encoding)) {
      throw new Error(`Invalid encoding: ${encoding}`)
    }
    return hostContext.hostFuncs.writeProxyCache(fileName, data, encoding)
  },
}
