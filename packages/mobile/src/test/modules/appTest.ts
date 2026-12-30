import {
  getDeviceName,
  getAppCacheSize,
  getSupportedAbis,
  getSystemLocale,
  getWindowSize,
  clearAppCache,
  isIgnoringBatteryOptimization,
  isNotificationsEnabled,
} from '@/shared/nativeModules/app'
import { Dirs, existsFile, writeFile } from '@/shared/nativeModules/fileSystem'

import type { RunIndependently } from './testTypes'

export const runClearAppCacheTest = async () => {
  const markerPath = `${Dirs.CacheDir}/clear-app-cache-smoke-${Date.now()}.tmp`
  await writeFile(markerPath, 'cache-clear-marker')
  await clearAppCache()
  if (await existsFile(markerPath)) throw new Error('Cache marker still exists after clearing app cache')
  return 'cache marker removed'
}

export const runAppChecks = async (runIndependently: RunIndependently) => {
  await runIndependently('app', 'supported ABIs', async () => {
    const abis = await getSupportedAbis()
    if (abis.length === 0) throw new Error('No supported ABI was returned')
    return abis
  })
  await runIndependently('app', 'device name', async () => {
    const name = await getDeviceName()
    if (!name.trim()) throw new Error('Device name is empty')
    return name
  })
  await runIndependently('app', 'system locale', async () => {
    const locale = await getSystemLocale()
    if (!locale.trim()) throw new Error('No system locale was returned')
    return locale
  })
  await runIndependently('app', 'window size', async () => {
    const size = getWindowSize()
    if (
      !Number.isFinite(size.width) ||
      !Number.isFinite(size.height) ||
      !Number.isFinite(size.rawWidth) ||
      !Number.isFinite(size.rawHeight) ||
      !Number.isFinite(size.scale) ||
      size.width <= 0 ||
      size.height <= 0 ||
      size.rawWidth <= 0 ||
      size.rawHeight <= 0 ||
      size.scale <= 0
    ) {
      throw new Error(`Invalid window size: ${JSON.stringify(size)}`)
    }
    return size
  })
  await runIndependently('app', 'notifications enabled', async () => {
    const enabled = await isNotificationsEnabled()
    if (typeof enabled !== 'boolean') throw new Error('Notifications state is not a boolean')
    return enabled
  })
  await runIndependently('app', 'ignoring battery optimization', async () => {
    const ignoring = await isIgnoringBatteryOptimization()
    if (typeof ignoring !== 'boolean') throw new Error('Battery optimization state is not a boolean')
    return ignoring
  })
  await runIndependently('app', 'cache size', async () => {
    const size = await getAppCacheSize()
    if (!Number.isFinite(size) || size < 0) throw new Error(`Invalid cache size: ${size}`)
    return size
  })
}
