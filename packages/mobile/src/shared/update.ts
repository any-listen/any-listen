import { compareVersions } from '@any-listen/common/common'
import { getLatestVersion } from '@any-listen/common/tools'

import { appEvent } from '@/app/event'
import { appState } from '@/app/state'

import { eachMirror } from './mirrorReuqest'
import { getSupportedAbis, installApk } from './nativeModules/app'
import { basename, Dirs, rename, unlink } from './nativeModules/fileSystem'
import { simpleDownload } from './nativeModules/utils'
import { decodeString } from './nativeModules/utils/decodeString'
import { request } from './request'
import { sleep } from './tools'

interface EventTypes {
  checking_for_update: never
  update_available: AnyListen.UpdateInfo
  update_not_available: AnyListen.UpdateInfo
  download_progress: AnyListen.DownloadProgressInfo
  update_downloaded: never
  error: Error
  ignore_version: string | null
}

type Listener = (event: unknown) => void
class UpdateEvent {
  private readonly listeners: Map<keyof EventTypes, Listener[]>
  constructor() {
    this.listeners = new Map()
  }
  off<T extends keyof EventTypes>(eventName: T, listener: (event: EventTypes[T]) => void) {
    let targetListeners = this.listeners.get(eventName)
    if (!targetListeners) return
    const index = targetListeners.indexOf(listener as Listener)
    if (index < 0) return
    targetListeners.splice(index, 1)
  }
  on<T extends keyof EventTypes>(eventName: T, listener: (event: EventTypes[T]) => void) {
    let targetListeners = this.listeners.get(eventName)
    if (!targetListeners) this.listeners.set(eventName, (targetListeners = []))
    targetListeners.push(listener as Listener)
    return () => {
      this.off(eventName, listener)
    }
  }
  emit<T extends keyof EventTypes>(eventName: T, ...[event]: EventTypes[T] extends never ? [] : [event: EventTypes[T]]) {
    setImmediate(() => {
      let targetListeners = this.listeners.get(eventName)
      if (!targetListeners) return
      for (const listener of Array.from(targetListeners)) {
        listener(event)
      }
    })
  }
}

const enName = 'YW55LWxpc3Rlbg=='
let name: string
let pkgName: string
// const address =
const initName = async () => {
  if (name && pkgName) return
  // eslint-disable-next-line require-atomic-updates
  name = await decodeString(enName)
  // eslint-disable-next-line require-atomic-updates
  pkgName = `${name}-mobile`
}
const getAddress = async () => {
  await initName()
  return [
    // [`https://github.com/${name}/${pkgName}/releases/latest/download/version.json`, 'direct'],
    [`https://raw.githubusercontent.com/${name}/${name}/main/packages/mobile/publish/version.json`, 'direct'],
    [`https://registry.npmjs.org/@${name}/${pkgName}/latest`, 'npm'],
    [`https://cdn.jsdelivr.net/gh/${name}/${name}/packages/mobile/publish/version.json`, 'direct'],
    [`https://fastly.jsdelivr.net/gh/${name}/${name}/packages/mobile/publish/version.json`, 'direct'],
    [`https://gcore.jsdelivr.net/gh/${name}/${name}/packages/mobile/publish/version.json`, 'direct'],
    [`https://registry.npmmirror.com/@${name}/${pkgName}/latest`, 'npm'],
    ['http://cdn.stsky.cn/any-listen/mobile/version.json', 'direct'],
  ] as const
}

const getDirectInfo = async (url: string) => {
  return request<Partial<AnyListen.UpdateInfo>>(url).then(({ body }) => {
    if (body.version == null) throw new Error('failed')
    return body as AnyListen.UpdateInfo
  })
}

const getNpmPkgInfo = async (url: string) => {
  return request<{ versionInfo?: string }>(url).then(({ body }) => {
    if (!body.versionInfo) throw new Error('failed')
    const info = JSON.parse(body.versionInfo) as Partial<AnyListen.UpdateInfo>
    if (info.version == null) throw new Error('failed')
    return info as AnyListen.UpdateInfo
  })
}

export const getUpdateInfo = async (index = 0): Promise<AnyListen.UpdateInfo> => {
  const [url, source] = (await getAddress())[index]
  let promise: Promise<AnyListen.UpdateInfo>
  switch (source) {
    case 'direct':
      promise = getDirectInfo(url)
      break
    case 'npm':
      promise = getNpmPkgInfo(url)
      break
  }

  return promise.catch(async (err: Error) => {
    index++
    if (index >= (await getAddress()).length) throw err
    return getUpdateInfo(index)
  })
}

class Update extends UpdateEvent {
  private latestVersion: AnyListen.VersionInfo | null = null
  private info: AnyListen.UpdateInfo | null = null
  initUpdate() {
    appEvent.on('updated_config', (keys, settings) => {
      if (keys.includes('common.allowPreRelease')) {
        void this.checkUpdateStatus()
      }
    })
  }
  async checkUpdateStatus() {
    if (!this.info) return false
    this.latestVersion = getLatestVersion(this.info, appState.appSetting['common.allowPreRelease'])
    if (compareVersions(appState.version.version, this.latestVersion.version) < 0) {
      this.emit('update_available', this.info)
      return true
    }
    this.emit('update_not_available', this.info)
    return false
  }
  async checkForUpdates() {
    this.emit('checking_for_update')
    try {
      this.info = await getUpdateInfo()
    } catch (err) {
      this.emit('error', err as Error)
      return false
    }

    return this.checkUpdateStatus()
  }
  async downloadUpdate() {
    if (!this.latestVersion) throw new Error('No update available')
    await downloader.download(this.latestVersion.version)
  }
  async isUpdateAvailable() {
    return this.checkForUpdates()
  }
  // eslint-disable-next-line @typescript-eslint/class-methods-use-this
  async quitAndInstall() {
    await downloader.quitUpdate()
  }
}
export const update = new Update()

export const startCheckUpdateTimeout = async (): Promise<void> => {
  await update.checkForUpdates().catch(() => {})
  await sleep(21600_000)
  return startCheckUpdateTimeout()
}

class Downloader {
  private readonly update: Update
  private abortController: AbortController | null = null
  private readonly abis = ['arm64-v8a', 'armeabi-v7a', 'x86_64', 'x86', 'universal']
  private apkSavePath: string | null = null
  constructor(update: Update) {
    this.update = update
  }
  private async getTargetAbi() {
    const supportedAbis = await getSupportedAbis()
    for (const abi of this.abis) {
      if (supportedAbis.includes(abi)) return abi
    }
    return this.abis[this.abis.length - 1]
  }

  stopDownload = () => {
    if (!this.abortController) return
    this.abortController.abort()
    this.abortController = null
    this.apkSavePath = null
  }

  download = async (version: string) => {
    this.stopDownload()

    const abi = await this.getTargetAbi()
    const url = `https://github.com/${name}/${pkgName}/releases/download/v${version}/${name}-v${version}-${abi}.apk`
    const tempPath = `${Dirs.CacheDir}/${name}.${abi}.apk.tmp`

    const abortController = new AbortController()
    this.abortController = abortController
    const { signal } = abortController
    this.update.emit('download_progress', { percent: 0, bytesPerSecond: 0, total: 0, transferred: 0, delta: 0 })
    void eachMirror(null, url, url, async (url: string) => {
      if (signal.aborted) throw new Error('request stopped')
      await simpleDownload(url, tempPath, {
        progressInterval: 500,
        connectionTimeout: 30000,
        readTimeout: 30000,
        onProgress: (progress) => {
          this.update.emit('download_progress', {
            total: progress.total,
            transferred: progress.downloaded,
            percent: progress.percent,
            bytesPerSecond: progress.bytesPerSecond,
            delta: 0,
          })
        },
        signal,
      }).catch(async (err) => {
        await unlink(tempPath).catch(() => {})
        throw err
      })
    })
      .then(async () => {
        const finalPath = tempPath.replace(/\.tmp$/, '')
        await rename(tempPath, basename(finalPath))
        this.apkSavePath = finalPath
        this.update.emit('update_downloaded')
      })
      .catch((err: Error) => {
        this.update.emit('error', err)
      })
  }

  quitUpdate = async () => {
    if (!this.apkSavePath) throw new Error('apk Save Path is null')
    await installApk(this.apkSavePath)
  }
}

const downloader = new Downloader(update)
