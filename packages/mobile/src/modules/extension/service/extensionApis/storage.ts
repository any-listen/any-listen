import { EXTENSION } from '@any-listen/common/constants'

import {
  dirname,
  existsFile,
  joinPath,
  mkdir,
  normalizePath,
  readDir,
  readFile,
  sep,
  unlink,
  writeFile,
  statFile,
} from '@/shared/nativeModules/fileSystem'

export const createStore = (path: string) => {
  const rootPath = joinPath(path, EXTENSION.storageDirName) + sep
  const buildPath = (names: string) => {
    const fullPath = normalizePath(joinPath(rootPath, names))
    if (!fullPath.startsWith(rootPath)) throw new Error('Invalid path')
    return fullPath
  }
  mkdir(rootPath).catch(() => {
    // ignore
  })

  return {
    async writeFile(path: string, content: string, encoding?: 'utf-8' | 'base64') {
      encoding ??= 'utf-8'
      if (typeof path != 'string') throw new Error('path required a string')
      if (typeof content != 'string') throw new Error('content required a string')
      const fullPath = buildPath(path)
      await mkdir(dirname(fullPath))
      await writeFile(fullPath, content, encoding)
    },
    async readFile(path: string, encoding?: 'utf-8' | 'base64') {
      encoding ??= 'utf-8'
      if (typeof path != 'string') throw new Error('path required a string')
      if (typeof encoding != 'string') throw new Error('encoding required a string')
      return readFile(buildPath(path), encoding)
    },
    async removeFile(path: string) {
      if (typeof path != 'string') throw new Error('path required a string')
      await unlink(buildPath(path))
    },
    async fileExists(path: string) {
      if (typeof path != 'string') throw new Error('path required a string')
      try {
        return await existsFile(buildPath(path))
      } catch {
        return false
      }
    },
    async listFiles(path?: string) {
      path ??= ''
      if (typeof path != 'string') throw new Error('path required a string')
      const fullPath = buildPath(path)
      return (await readDir(fullPath)).map((file) => file.name)
    },
    async statFile(path: string) {
      if (typeof path != 'string') throw new Error('path required a string')
      const stats = await statFile(buildPath(path))
      if (!stats) throw new Error('File not found')
      return {
        isFile: stats.isFile,
        size: stats.size,
        createTime: stats.lastModified,
        updateTime: stats.lastModified,
      }
    },
  }
}
