import type { TurboModule } from 'react-native'
import { TurboModuleRegistry } from 'react-native'

export interface NativeProxyConfig {
  maxCacheBodyBytes: number
  maxConnections: number
  headerTimeoutMs: number
  resourceTtlMs: number
  maxResources: number
  tempFileExtension: string
  startPort: number
  startAttempts: number
  cacheMaxAgeSeconds: number
  maxConcurrentProbes: number
  maxQueuedProbes: number
}

export interface Spec extends TurboModule {
  init: (
    cacheDir: string,
    path: string,
    allowedExtensions: string[],
    excludedRequestHeaders: string[],
    excludedResponseHeaders: string[],
    config: NativeProxyConfig
  ) => Promise<string>
  add: (
    name: string,
    url: string,
    headerNames: string[],
    headerValues: string[],
    cache: boolean,
    timeout: number
  ) => Promise<void>
  remove: (name: string) => Promise<void>
  getCacheSize: () => Promise<number>
  clearCache: () => Promise<void>
}

export default TurboModuleRegistry.getEnforcing<Spec>('ProxyServerModule')
