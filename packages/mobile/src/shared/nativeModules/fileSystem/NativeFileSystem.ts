import type { TurboModule } from 'react-native'
import { TurboModuleRegistry } from 'react-native'

export interface NativeFileInfo {
  name: string
  path: string
  isDirectory: boolean
  isFile: boolean
  lastModified: number
  canRead: boolean
  data: string
  mimeType: string | null
  size: number
}

export interface NativeOpenDocumentOptions {
  mimeTypes?: string[]
  extTypes?: string[]
  multi?: boolean
  toPath?: string
  encoding?: string
  persist?: boolean
}

export interface NativeFileSystemDirs {
  CacheDir: string
  DatabaseDir: string
  DocumentDir: string
  MainBundleDir: string
  SDCardDir: string
}

export interface Spec extends TurboModule {
  getConstants: () => NativeFileSystemDirs
  getExternalStoragePaths: (is_removable: boolean) => Promise<string[]>
  getAllExternalStoragePaths: () => Promise<string[]>
  getPersistedUriPermissions: () => Promise<string[]>
  releasePersistableUriPermission: (uri: string) => Promise<void>
  openDocumentTree: (persist: boolean) => Promise<NativeFileInfo>
  openDocument: (options: NativeOpenDocumentOptions) => Promise<NativeFileInfo>
  openDocuments: (options: NativeOpenDocumentOptions) => Promise<NativeFileInfo[]>
  ls: (path: string) => Promise<NativeFileInfo[]>
  readFile: (path: string, encoding: string) => Promise<string>
  readLastLines: (path: string, lineCount: number) => Promise<string>
  writeFile: (path: string, data: string, encoding: string) => Promise<void>
  appendFile: (path: string, data: string, encoding: string) => Promise<void>
  mkdir: (path: string) => Promise<NativeFileInfo>
  stat: (path: string) => Promise<NativeFileInfo>
  exists: (path: string) => Promise<boolean>
  unlink: (path: string) => Promise<boolean>
  cp: (fromPath: string, toPath: string) => Promise<void>
  mv: (fromPath: string, toPath: string) => Promise<boolean>
  rename: (fromPath: string, name: string) => Promise<boolean>
  gzipFile: (fromPath: string, toPath: string) => Promise<void>
  unGzipFile: (fromPath: string, toPath: string) => Promise<void>
  packTar: (fromPath: string, toPath: string) => Promise<void>
  unpackTar: (fromPath: string, toPath: string) => Promise<void>
  hash: (path: string, algorithm: string) => Promise<string>
  verifySignatureFile: (path: string, publicKey: string, signature: string) => Promise<boolean>
}

export default TurboModuleRegistry.getEnforcing<Spec>('FileSystemModule')
