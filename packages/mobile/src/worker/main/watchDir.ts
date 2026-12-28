import { MEDIA_FILE_TYPES_LOCAL } from '@any-listen/common/constants'

import { closeWatchDir, createWatchDir, startWatchDir, type FileAction } from '@/shared/nativeModules/fileSystemWatcher'

export const createMusicDirWatcher = async (
  dir: string,
  onFile: (action: FileAction, path: string) => void,
  onReady: () => void,
  onError: (message: string) => void,
  options: { recursive?: boolean; persistent?: boolean; usePolling?: boolean; ignorePermissionErrors?: boolean } = {}
) => {
  const id = await createWatchDir(dir, onFile, onReady, onError, {
    persistent: options.persistent,
    filter: MEDIA_FILE_TYPES_LOCAL,
    depth: options.recursive ? 5 : 0,
    ...(options.usePolling
      ? {
          polling: true,
          pollingInterval: 30000,
        }
      : {}),
    ignorePermissionErrors: options.ignorePermissionErrors,
    atomic: 1000,
  })
  try {
    await startWatchDir(id)
  } catch (error) {
    await closeWatchDir(id)
    throw error
  }
  return id
}
export const removeMusicDirWatcher = async (id: string) => {
  await closeWatchDir(id)
}
