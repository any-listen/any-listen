import { isUrl } from '@any-listen/common/common'

import NativeFileSystem from './NativeFileSystem'
import type { Directories, Encoding, FileType, HashAlgorithm, OpenDocumentOptions } from './types'

const AndroidScoped = {
  async getPersistedUriPermissions(): Promise<string[]> {
    return NativeFileSystem.getPersistedUriPermissions()
  },
  async releasePersistableUriPermission(path: string) {
    await NativeFileSystem.releasePersistableUriPermission(path)
  },
  async openDocumentTree(isPersist: boolean): Promise<FileType> {
    return NativeFileSystem.openDocumentTree(isPersist)
  },
  async openDocument(options: OpenDocumentOptions): Promise<FileType> {
    return NativeFileSystem.openDocument(options)
  },
  async openDocuments(options: OpenDocumentOptions): Promise<FileType[]> {
    return NativeFileSystem.openDocuments(options)
  },
}

const FileSystem = {
  /**
   * Copy a file.
   */
  async cp(source: string, target: string): Promise<void> {
    return NativeFileSystem.cp(source, target)
  },

  /**
   * Check if a path exists.
   */
  async exists(path: string): Promise<boolean> {
    return NativeFileSystem.exists(path)
  },

  /**
   * List files in a directory.
   */
  async ls(path: string): Promise<FileType[]> {
    return NativeFileSystem.ls(path)
  },

  /**
   * Make a new directory.
   *
   * Returns path of the created directory.
   */
  async mkdir(path: string): Promise<FileType> {
    return NativeFileSystem.mkdir(path)
  },

  /**
   * move a file.
   */
  async mv(source: string, target: string): Promise<boolean> {
    return NativeFileSystem.mv(source, target)
  },

  /**
   * rename a file.
   */
  async rename(source: string, name: string): Promise<boolean> {
    return NativeFileSystem.rename(source, name)
  },

  /**
   * Read the content of a file.
   */
  async readFile(path: string, encoding: Encoding = 'utf-8'): Promise<string> {
    return NativeFileSystem.readFile(path, encoding)
  },

  /**
   * Read file metadata.
   */
  async stat(path: string): Promise<FileType | null> {
    return NativeFileSystem.stat(path).catch(() => null)
  },

  /**
   * Delete a file.
   */
  async unlink(path: string): Promise<boolean> {
    return NativeFileSystem.unlink(path)
  },

  /**
   * Write content to a file.
   *
   * Default encoding of `data` is assumed utf-8.
   */
  async writeFile(path: string, data: string, encoding: Encoding = 'utf-8'): Promise<void> {
    return NativeFileSystem.writeFile(path, data, encoding)
  },
  /**
   * Append content to a file.
   *
   * Default encoding of `data` is assumed utf-8.
   */
  async appendFile(path: string, data: string, encoding: Encoding = 'utf-8'): Promise<void> {
    return NativeFileSystem.appendFile(path, data, encoding)
  },

  /**
   * Read the last lines of a file.
   *
   * Default number of lines is 100.
   */
  async readLastLines(filePath: string, lineCount = 100): Promise<string> {
    return NativeFileSystem.readLastLines(filePath, lineCount)
  },

  /**
   * Gzip to a file.
   */
  async gzipFile(source: string, target: string): Promise<void> {
    return NativeFileSystem.gzipFile(source, target)
  },
  /**
   * UnGzip to a file.
   */
  async unGzipFile(source: string, target: string): Promise<void> {
    return NativeFileSystem.unGzipFile(source, target)
  },
  /**
   * Pack a file or directory into a tar archive.
   *
   * If `source` is a directory, its contents are packed relative to it.
   * If `source` is a file, it is packed with its file name as the entry name.
   */
  async packTar(source: string, target: string): Promise<void> {
    return NativeFileSystem.packTar(source, target)
  },
  /**
   * Unpack a tar archive into a directory.
   *
   * Supports both uncompressed tar and gzip-compressed tar (e.g. `.tgz`).
   */
  async unpackTar(source: string, target: string): Promise<void> {
    return NativeFileSystem.unpackTar(source, target)
  },
  /**
   * Get File hash string.
   *
   * Default algorithm is md5.
   */
  async hash(path: string, algorithm: HashAlgorithm = 'md5'): Promise<string> {
    return NativeFileSystem.hash(path, algorithm)
  },
  async verifySignatureFile(path: string, publicKey: string, signature: string): Promise<boolean> {
    return NativeFileSystem.verifySignatureFile(path, publicKey, signature)
  },
}

export type { Directories, Encoding, FileType, HashAlgorithm, OpenDocumentOptions } from './types'

export const Dirs: Directories = NativeFileSystem.getConstants()

export const joinPath = (...paths: string[]) => paths.join('/').replace(/\\/g, '/').replace(/\.\//g, '').replace(/\/+/g, '/')
/**
 * 拼接文件路径，兼容 Android SAF 的 content:// URI
 */
export const joinFilePath = (dir: string, name: string) => {
  if (dir.startsWith('content://')) return `${dir.replace(/\/+$/, '')}/${encodeURIComponent(name)}`
  return joinPath(dir, name)
}
export const normalizePath = (path: string): string => {
  if (!path) return '.'

  const normalized = path.replace(/\\/g, '/').replace(/\/+/g, '/')
  const absolute = normalized.startsWith('/')
  const trailingSeparator = normalized.endsWith('/')
  const parts: string[] = []

  for (const part of normalized.split('/')) {
    if (!part || part === '.') continue
    if (part === '..') {
      if (parts.length > 0 && parts[parts.length - 1] !== '..') parts.pop()
      else if (!absolute) parts.push(part)
    } else {
      parts.push(part)
    }
  }

  let result = `${absolute ? '/' : ''}${parts.join('/')}`
  result ||= absolute ? '/' : '.'
  if (trailingSeparator && result !== '/' && result !== '.') result += '/'
  return result
}
export const dirname = (path: string) => path.substring(0, path.lastIndexOf('/'))
export const isAbsolute = (path: string) => path.startsWith('/')
export const sep = '/'

export const extnameRaw = (name: string) => (name.lastIndexOf('.') > 0 ? name.substring(name.lastIndexOf('.')) : '')
export const extname = (name: string) => extnameRaw(isUrl(name) ? name.split('?')[0] : name).toLowerCase()
export const basename = (path: string, ext?: string) => {
  if (isUrl(path)) path = path.split('?')[0]
  const base = path.substring(path.lastIndexOf('/') + 1)
  if (ext && base.endsWith(ext)) return base.substring(0, base.length - ext.length)
  return base
}

export const getExternalStoragePaths = async (isRemovable?: boolean): Promise<string[]> => {
  return isRemovable == null
    ? NativeFileSystem.getAllExternalStoragePaths()
    : NativeFileSystem.getExternalStoragePaths(isRemovable)
}

export const selectManagedFolder = async (isPersist = false) => AndroidScoped.openDocumentTree(isPersist)
export const selectFile = async (options: OpenDocumentOptions) => AndroidScoped.openDocument(options)
export const selectFiles = async (options: OpenDocumentOptions) => AndroidScoped.openDocuments(options)
export const removeManagedFolder = async (path: string) => AndroidScoped.releasePersistableUriPermission(path)
export const getManagedFolders = async () => AndroidScoped.getPersistedUriPermissions()

export const readDir = async (path: string) => FileSystem.ls(path)

export const unlink = async (path: string) => FileSystem.unlink(path)

export const mkdir = async (path: string) => FileSystem.mkdir(path)

export const statFile = async (path: string) => FileSystem.stat(path)
export const hashFile = async (path: string, algorithm: HashAlgorithm) => FileSystem.hash(path, algorithm)

export const readFile = async (path: string, encoding?: Encoding) => FileSystem.readFile(path, encoding)
export const readLastLines = async (path: string, lineCount?: number) => FileSystem.readLastLines(path, lineCount)

export const copyFile = async (fromPath: string, toPath: string) => FileSystem.cp(fromPath, toPath)

export const moveFile = async (fromPath: string, toPath: string) => FileSystem.mv(fromPath, toPath)
export const gzipFile = async (fromPath: string, toPath: string) => FileSystem.gzipFile(fromPath, toPath)
export const unGzipFile = async (fromPath: string, toPath: string) => FileSystem.unGzipFile(fromPath, toPath)
export const packTar = async (fromPath: string, toPath: string) => FileSystem.packTar(fromPath, toPath)
export const unpackTar = async (fromPath: string, toPath: string) => FileSystem.unpackTar(fromPath, toPath)
export const existsFile = async (path: string) => FileSystem.exists(path)
export const existsFileWithError = async (path: string) =>
  existsFile(path).then((exists) => {
    if (!exists) throw new Error(`Path does not exist: ${path}`)
  })

export const rename = async (path: string, name: string) => FileSystem.rename(path, name)

export const writeFile = async (path: string, data: string, encoding?: Encoding) => FileSystem.writeFile(path, data, encoding)

export const appendFile = async (path: string, data: string, encoding?: Encoding) => FileSystem.appendFile(path, data, encoding)

export const verifySignatureFile = async (path: string, publicKey: string, signature: string) =>
  FileSystem.verifySignatureFile(path, publicKey, signature)
