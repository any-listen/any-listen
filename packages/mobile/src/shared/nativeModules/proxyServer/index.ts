import { API_PREFIX, PROXY_SERVER_PATH } from '@any-listen/common/constants'
import { allowedProxyExtensions, excludedProxyRequestHeaders, excludedProxyResponseHeaders } from '@any-listen/common/proxyServer'
import { buildVirtualPublicPath } from '@any-listen/common/tools'

import { extname, joinPath, writeFile } from '@/shared/nativeModules/fileSystem'
import { md5, randomUUID, sha256 } from '@/shared/nativeModules/utils/crypto'

import NativeProxyServer from './NativeProxyServer'
import type { NativeProxyConfig } from './NativeProxyServer'

export interface ProxyServerConfig extends NativeProxyConfig {
  cacheDir: string
  path: string
  allowedExtensions: string[]
  excludedRequestHeaders: string[]
  excludedResponseHeaders: string[]
}

export interface ProxyOptions {
  headers?: Record<string, string | string[]>
  timeout?: number
}

export const proxyServerState = { host: '', path: '', cacheDir: '', allowedExtensions: [] as string[] }

const initProxyServer = async (config: ProxyServerConfig) => {
  const host = await NativeProxyServer.init(
    config.cacheDir,
    config.path,
    config.allowedExtensions,
    config.excludedRequestHeaders,
    config.excludedResponseHeaders,
    {
      maxCacheBodyBytes: config.maxCacheBodyBytes,
      maxConnections: config.maxConnections,
      headerTimeoutMs: config.headerTimeoutMs,
      resourceTtlMs: config.resourceTtlMs,
      maxResources: config.maxResources,
      tempFileExtension: config.tempFileExtension,
      startPort: config.startPort,
      startAttempts: config.startAttempts,
      cacheMaxAgeSeconds: config.cacheMaxAgeSeconds,
      maxConcurrentProbes: config.maxConcurrentProbes,
      maxQueuedProbes: config.maxQueuedProbes,
    }
  )
  proxyServerState.host = host
  proxyServerState.path = config.path.replace(/\/+$/, '')
  proxyServerState.cacheDir = config.cacheDir
  proxyServerState.allowedExtensions = config.allowedExtensions.map((extension) => extension.toLowerCase())
  return host
}

const initDefaultProxyServer = async (cacheDir: string) =>
  initProxyServer({
    cacheDir: joinPath(cacheDir, 'proxy'),
    path: `${API_PREFIX}${PROXY_SERVER_PATH}`,
    allowedExtensions: allowedProxyExtensions,
    excludedRequestHeaders: excludedProxyRequestHeaders,
    excludedResponseHeaders: excludedProxyResponseHeaders,
    maxCacheBodyBytes: 512 * 1024 * 1024,
    maxConnections: 32,
    headerTimeoutMs: 15000,
    resourceTtlMs: 6 * 60 * 60 * 1000,
    maxResources: 1000,
    tempFileExtension: '.tmp',
    startPort: 19500,
    startAttempts: 11,
    cacheMaxAgeSeconds: 31536000,
    maxConcurrentProbes: 4,
    maxQueuedProbes: 64,
  })

const addProxy = async (name: string, url: string, options: ProxyOptions = {}, enabledCache = false) => {
  const entries = Object.entries(options.headers ?? {})
  await NativeProxyServer.add(
    name,
    url,
    entries.map(([key]) => key),
    entries.map(([, value]) => (Array.isArray(value) ? value.join(', ') : value)),
    enabledCache,
    options.timeout ?? 5000
  )
  return buildVirtualPublicPath(proxyServerState.path, name)
}

export const createProxy = async (url: string, options: ProxyOptions = {}, enabledCache = false) => {
  if (url.length > 2048) throw new Error('URL too long')
  const pathname = url.split('?')[0]
  const filename = pathname.slice(pathname.lastIndexOf('/') + 1)
  const dot = filename.lastIndexOf('.')
  const extension = dot > 0 ? filename.slice(dot).toLowerCase() : ''
  if (extension && !proxyServerState.allowedExtensions.includes(extension)) throw new Error('Not allowed file type')
  const name = (await sha256(`${url}.${Date.now()}.${await randomUUID()}`, 'utf-8')) + extension
  console.log('createProxy name', url, name)
  return addProxy(name, url, options, enabledCache)
}

export const writeProxyCache = async (
  fileName: string,
  data: string,
  encoding: 'utf-8' | 'base64' = 'base64'
): Promise<string> => {
  if (!proxyServerState.host || !proxyServerState.cacheDir) throw new Error('Proxy server is not initialized')
  const source = (await md5(data, encoding)) + fileName
  if (source.length > 2048) throw new Error('URL too long')
  const basename = source.slice(source.lastIndexOf('/') + 1)
  const extension = basename === '..' ? '' : extname(basename)
  if (extension && !proxyServerState.allowedExtensions.includes(extension)) throw new Error('Not allowed file type')
  const name = (await sha256(source, 'utf-8')) + extension
  await writeFile(joinPath(proxyServerState.cacheDir, name), data, encoding)
  return buildVirtualPublicPath(proxyServerState.path, name)
}

export const removeProxy = async (name: string) => NativeProxyServer.remove(name)
export const getCacheSize = async () => NativeProxyServer.getCacheSize()
export const clearCache = async () => NativeProxyServer.clearCache()
export { initDefaultProxyServer as initProxyServer }
