import { hostContext } from '@/host/state'

const availableEncodings = ['utf-8', 'base64'] as const
export const storage = {
  async writeFile(path: string, content: string, encoding?: 'utf-8' | 'base64') {
    if (typeof path != 'string') throw new Error('path required a string')
    if (typeof content != 'string') {
      throw new Error('content required a string')
    }
    if (encoding && !availableEncodings.includes(encoding)) {
      throw new Error(`Invalid encoding: ${encoding}`)
    }
    await hostContext.hostFuncs.writeFile(path, content, encoding)
  },
  async readFile(path: string, encoding?: 'utf-8' | 'base64') {
    if (typeof path != 'string') throw new Error('path required a string')
    if (encoding && !availableEncodings.includes(encoding)) {
      throw new Error(`Invalid encoding: ${encoding}`)
    }
    return hostContext.hostFuncs.readFile(path, encoding)
  },
  async removeFile(path: string) {
    if (typeof path != 'string') throw new Error('path required a string')
    await hostContext.hostFuncs.removeFile(path)
  },
  async fileExists(path: string) {
    if (typeof path != 'string') throw new Error('path required a string')
    return hostContext.hostFuncs.fileExists(path)
  },
  async listFiles(path = '') {
    if (typeof path != 'string') throw new Error('path required a string')
    return hostContext.hostFuncs.listFiles(path)
  },
  async statFile(path: string) {
    if (typeof path != 'string') throw new Error('path required a string')
    return hostContext.hostFuncs.statFile(path)
  },
}
