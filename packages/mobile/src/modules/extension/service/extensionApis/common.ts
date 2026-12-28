import { createCache } from '@any-listen/common/cache'
import { generateId } from '@any-listen/common/common'
import { cloneData } from '@any-listen/common/utils'

import { basename, readFile, sep, writeFile } from '@/shared/nativeModules/fileSystem'
import { showOpenBox, showSaveBox } from '@/shared/tools'
import { closeMessageBox, showInputBox, showMessageBox } from '@/viewModules/page/store/action'

import { boxTools } from '../../clientTools'

interface SaveTarget {
  dir: string
  defaultFileName?: string
}

const handleShowMessageBox = async (key: string, extId: string, options: AnyListen.IPCCommon.MessageDialogOptions) => {
  if (options.modal) {
    return boxTools.showBox(key, extId, async () => {
      return showMessageBox(key, extId, options)
    })
  }
  return showMessageBox(key, extId, options)
}

const getFileName = (name: string) => {
  if (!name || name === '.' || name === '..' || name.includes('/') || name.includes('\\')) {
    throw new Error('Invalid file name')
  }
  return name
}

const joinPath = (dir: string, name: string) => {
  return `${dir.endsWith(sep) ? dir : `${dir}${sep}`}${name}`
}

const decodePath = (path: string) => {
  if (path.startsWith('content://')) return decodeURIComponent(path.slice('content://'.length))
  return path
}
export const createCommon = (extension: AnyListen.Extension.Extension) => {
  let openDirs: ReturnType<typeof createCache<string>> | undefined
  let saveDirs: ReturnType<typeof createCache<SaveTarget>> | undefined

  return {
    async showMessageBox(key: string, options: AnyListen.IPCCommon.MessageDialogOptions): Promise<number> {
      const data = await handleShowMessageBox(key, extension.id, cloneData(options))
      return cloneData(data)
    },
    async showInputBox(key: string, { validateInput, ...opts }: AnyListen.IPCCommon.InputDialogOptions) {
      const data = await showInputBox(key, extension.id, opts, validateInput)
      return cloneData(data)
    },
    async showOpenBox(key: string, options: AnyListen.IPCCommon.OpenDialogOptions): Promise<string[]> {
      const data = await showOpenBox(key, extension.id, cloneData(options))
      if (!data.length) return []
      openDirs ||= createCache<string>({ ttl: 30 * 60 * 1000 }) // 30 minutes
      const paths: string[] = []
      for (const path of data) {
        const vpath = `content://${basename(decodePath(path))}`
        paths.push(vpath)
        openDirs.set(vpath, path)
      }
      return paths
    },
    async showSaveBox(key: string, options: AnyListen.IPCCommon.SaveDialogOptions): Promise<string> {
      const dir = await showSaveBox(key, extension.id, cloneData(options))
      if (!dir) return ''
      saveDirs ||= createCache<SaveTarget>({ ttl: 30 * 60 * 1000 }) // 30 minutes
      const vdir = `content://${generateId()}`
      saveDirs.set(vdir, {
        dir,
        defaultFileName: options.defaultFileName,
      })
      return vdir
    },
    async closeMessageBox(key: string): Promise<void> {
      return closeMessageBox(key)
    },
    async readOpenBoxFile(path: string, format: 'utf-8' | 'base64' = 'utf-8'): Promise<string> {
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
      return readFile(rawPath, format)
    },
    async writeSaveBoxFile(dir: string, name: string, content: string, encoding: 'utf-8' | 'base64' = 'utf-8'): Promise<string> {
      const target = saveDirs?.get(dir)
      if (!target) throw new Error('Not Allowed to access this file')
      switch (encoding) {
        case 'utf-8':
        case 'base64':
          break
        // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check
        default:
          throw new Error('Invalid encoding')
      }
      const fileName = getFileName(name || target.defaultFileName || '')
      const path = joinPath(target.dir, fileName)
      await writeFile(path, content, encoding)
      return path
    },
  } as const
}
