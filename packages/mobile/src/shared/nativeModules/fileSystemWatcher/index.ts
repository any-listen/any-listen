import { DeviceEventEmitter } from 'react-native'

import NativeFileSystemWatcher from './NativeFileSystemWatcher'

export type FileAction = 'add' | 'change' | 'unlink'

interface WatchEvent {
  taskId: string
  type: FileAction | 'ready' | 'error'
  path?: string
  mtimeMs?: number
  size?: number
  message?: string
}

const listeners = new Map<string, { remove: () => void }>()

export const createWatchDir = async (
  /**
   * The directory to watch.
   * Example: '/path/to/directory' or 'content://...'
   */
  dir: string,
  onFileChanged: (action: FileAction, path: string, mtimeMs?: number, size?: number) => void,
  onReady: () => void,
  onError: (message: string) => void,
  options: {
    /**
     * The maximum subdirectory depth to traverse. Omit for unlimited depth; 0 watches only the root.
     */
    depth?: number
    /**
     * Whether the watcher should keep the process alive. Android controls process lifetime.
     */
    persistent?: boolean
    /**
     * Whether to force polling. Otherwise native FileObserver is used for real paths, and ContentObserver
     * with an adaptive fallback scan is used for Android document tree URIs.
     */
    polling?: boolean
    /**
     * Polling interval in milliseconds, at least 100. Also used as the base interval for adaptive fallback scans.
     * Defaults to 2000 for document trees, otherwise 100.
     */
    pollingInterval?: number
    /**
     * Whether to ignore permission errors.
     */
    ignorePermissionErrors?: boolean
    /**
     * Merge an unlink followed by an add into a change within this many milliseconds.
     * True uses 100 ms; the default is true for native events and false when polling is requested.
     */
    atomic?: boolean | number
    /**
     * An array file extensions to filter which files to watch.
     * Empty array means no filtering.
     * Example: ['mp3', 'flac']
     */
    filter?: readonly string[]
  } = {}
): Promise<string> => {
  const taskId = await NativeFileSystemWatcher.createWatchDir(dir, {
    depth: options.depth ?? -1,
    persistent: options.persistent ?? true,
    polling: options.polling ?? false,
    pollingInterval: options.pollingInterval ?? (dir.startsWith('content://') ? 2000 : 100),
    ignorePermissionErrors: options.ignorePermissionErrors ?? false,
    atomic:
      options.atomic === false || (options.atomic == null && options.polling)
        ? 0
        : options.atomic === true || options.atomic == null
          ? 100
          : options.atomic,
    filter: options.filter ?? [],
  })
  listeners.set(
    taskId,
    DeviceEventEmitter.addListener('fileSystemWatcher', (event: WatchEvent) => {
      if (event.taskId !== taskId) return
      if (event.type === 'ready') onReady()
      else if (event.type === 'error') onError(event.message ?? 'Watcher error')
      else if (event.path != null) onFileChanged(event.type, event.path, event.mtimeMs, event.size)
    })
  )
  return taskId
}

export const startWatchDir = async (taskId: string) => NativeFileSystemWatcher.startWatchDir(taskId)
export const closeWatchDir = async (taskId: string) => {
  try {
    await NativeFileSystemWatcher.closeWatchDir(taskId)
  } finally {
    listeners.get(taskId)?.remove()
    listeners.delete(taskId)
  }
}
