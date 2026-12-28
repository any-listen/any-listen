import type { TurboModule } from 'react-native'
import { TurboModuleRegistry } from 'react-native'

export interface WatchOptions {
  depth: number
  persistent: boolean
  polling: boolean
  pollingInterval: number
  ignorePermissionErrors: boolean
  atomic: number
  filter: readonly string[]
}

export interface Spec extends TurboModule {
  createWatchDir: (dir: string, options: WatchOptions) => Promise<string>
  startWatchDir: (taskId: string) => Promise<void>
  closeWatchDir: (taskId: string) => Promise<void>
}

export default TurboModuleRegistry.getEnforcing<Spec>('FileSystemWatcherModule')
