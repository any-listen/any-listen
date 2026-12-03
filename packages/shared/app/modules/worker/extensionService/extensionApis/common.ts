import { createCache } from '@any-listen/common/cache'
import { cloneData } from '@any-listen/common/utils'
import { toMD5, readFile, writeFile, normalizePath, dirname, basename, sep } from '@any-listen/nodejs'
import { createProxyCallback } from 'message2call'

import { extensionState } from '../state'

export const createCommon = (extension: AnyListen.Extension.Extension) => {
  let openDirs: ReturnType<typeof createCache<string>> | undefined
  let saveDirs: ReturnType<typeof createCache<string>> | undefined

  return {
    async showMessageBox(key: string, options: AnyListen.IPCCommon.MessageDialogOptions) {
      const data = await extensionState.remoteFuncs.showMessageBox(key, extension.id, cloneData(options))
      return cloneData(data)
    },
    async showInputBox(key: string, { validateInput, ...opts }: AnyListen.IPCCommon.InputDialogOptions) {
      const validateInputCallback = validateInput ? createProxyCallback(validateInput) : undefined
      const data = await extensionState.remoteFuncs
        .showInputBox(key, extension.id, cloneData(opts), validateInputCallback)
        .finally(() => {
          validateInputCallback?.releaseProxy()
        })
      return cloneData(data)
    },
    async showOpenBox(key: string, options: AnyListen.IPCCommon.OpenDialogOptions) {
      const data = await extensionState.remoteFuncs.showOpenBox(key, extension.id, cloneData(options))
      if (!data.length) return []
      openDirs ||= createCache<string>({ ttl: 30 * 60 * 1000 }) // 30 minutes
      const paths: string[] = []
      for (const path of data) {
        const vpath = `content://${basename(path)}`
        paths.push(vpath)
        openDirs.set(vpath, path)
      }
      return paths
    },
    async showSaveBox(key: string, options: AnyListen.IPCCommon.SaveDialogOptions) {
      const dir = await extensionState.remoteFuncs.showSaveBox(key, extension.id, cloneData(options))
      if (!dir) return dir
      saveDirs ||= createCache<string>({ ttl: 30 * 60 * 1000 }) // 30 minutes
      const vdir = `content://${toMD5(dir)}`
      saveDirs.set(vdir, dir)
      return vdir
    },
    async closeMessageBox(key: string) {
      return extensionState.remoteFuncs.closeMessageBox(key)
    },
    async readOpenBoxFile(path: string, format: 'utf-8' | 'base64' = 'utf-8') {
      const rawPath = openDirs?.get(path)
      if (!rawPath) throw new Error('Not Allowed to access this file')
      switch (format) {
        case 'utf-8':
        case 'base64':
          break
        // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check
        default:
          throw new Error('Invalid format')
      }
      const data = await readFile(rawPath)
      return data.toString(format)
    },
    async writeSaveBoxFile(dir: string, name: string, content: string, encoding: 'utf-8' | 'base64' = 'utf-8') {
      let rawPath = saveDirs?.get(dir)
      if (!rawPath) throw new Error('Not Allowed to access this file')
      let path: string
      if (name) {
        if (!rawPath.endsWith(sep)) rawPath += sep
        path = normalizePath(`${rawPath}${name}`)
        let dirPath = dirname(path)
        if (!dirPath.endsWith(sep)) dirPath += sep
        if (rawPath !== dirPath) throw new Error('Not Allowed to access this file')
      } else {
        path = rawPath
      }
      await writeFile(path, encoding == 'utf-8' ? content : Buffer.from(content, 'base64'))
      return path
    },
  } as const
}
