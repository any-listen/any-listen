import type { TurboModule } from 'react-native'
import { TurboModuleRegistry } from 'react-native'
import type { UnsafeObject } from 'react-native/Libraries/Types/CodegenTypes'

export interface Spec extends TurboModule {
  createTimer: (delayMs: number, repeating: boolean) => string
  clearTimer: (id: string) => void
  clearAllTimers: () => void
  acknowledge: (id: string) => void
  createDownload: (options: UnsafeObject) => string
  startDownload: (id: string) => void
  stopDownload: (id: string) => void
  deflate: (data: string, encoding: string, finishFlush: string) => Promise<string>
  inflate: (data: string, encoding: string, finishFlush: string) => Promise<string>
  gzip: (data: string, encoding: string, finishFlush: string) => Promise<string>
  gunzip: (data: string, encoding: string, finishFlush: string) => Promise<string>
  decodeString: (data: string) => Promise<string>
}

export default TurboModuleRegistry.getEnforcing<Spec>('UtilsModule')
