export interface FileType {
  /** Document Tree Uri for the file or directory */
  // uri: string
  /** Name of the file or directory */
  name: string
  /** Storage path for the file */
  path: string
  isDirectory: boolean
  isFile: boolean
  /** Last modified date of the file or directory */
  lastModified: number
  /** Creation date of the file or directory */
  canRead: boolean
  /** data read from the file */
  data: string
  /** mime type of the file */
  mimeType: string | null
  size: number
}
export type Encoding = 'base64' | 'utf-8'
export type HashAlgorithm = 'md5' | 'sha1' | 'sha256' | 'sha512'

export interface Directories {
  /**
   * Temporary files. System/user may delete these if device storage is low.
   */
  CacheDir: string

  /**
   * System recommended location for SQLite files.
   *
   * Android only.
   */
  DatabaseDir?: string

  /**
   * Persistent data. Generally user created content.
   */
  DocumentDir: string

  /**
   * App's default root directory.
   */
  MainBundleDir: string

  /**
   * Root path to removable media. Prefer `cpExternal()` when possible, as
   * Android discourages this access method.
   *
   * Android only.
   */
  SDCardDir: string
}

export interface OpenDocumentOptions {
  mimeTypes?: string[]
  extTypes?: string[]
  multi?: boolean
  toPath?: string
  encoding?: Encoding
  /** 是否持久化所选文件的访问权限（Android SAF） */
  persist?: boolean
}
