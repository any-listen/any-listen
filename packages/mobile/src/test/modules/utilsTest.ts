import { Dirs, readFile, unlink } from '@/shared/nativeModules/fileSystem'
import {
  clearBackgroundInterval,
  clearBackgroundTimeout,
  setBackgroundInterval,
  setBackgroundTimeout,
} from '@/shared/nativeModules/utils'
import { createDownload, simpleDownload, startDownload, stopDownload } from '@/shared/nativeModules/utils/downloader'
import { deflate, gzip, gunzip, inflate } from '@/shared/nativeModules/utils/zlib'

import type { RunIndependently } from './testTypes'

const sleep = async (milliseconds: number) => {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, milliseconds)
  })
}

const assertNotTriggered = (didTrigger: boolean) => {
  if (didTrigger) throw new Error('Cleared background timeout still fired')
}

export const runUtilsChecks = async (runIndependently: RunIndependently) => {
  const zlibText = 'Native zlib test: 你好 / gzip / deflate'
  await runIndependently('utils', 'deflate/inflate UTF-8 round trip', async () => {
    const compressed = await deflate(zlibText)
    const restored = await inflate(compressed)
    if (restored !== zlibText) throw new Error('Deflate/inflate round trip changed the text')
    return { compressedLength: compressed.length, restored }
  })
  await runIndependently('utils', 'gzip/gunzip UTF-8 round trip', async () => {
    const compressed = await gzip(zlibText)
    const restored = await gunzip(compressed)
    if (restored !== zlibText) throw new Error('Gzip/gunzip round trip changed the text')
    return { compressedLength: compressed.length, restored }
  })
  await runIndependently('utils', 'Node deflate fixture', async () => {
    const restored = await inflate('eJzzSyzJLEtVqMrJTFIoSS0usVJ4snfB06V7FfQV0qsyCxT0FVJS03ISS1IBXUkQaA==')
    if (restored !== zlibText) throw new Error('Node deflate fixture did not decode to the expected text')
    return restored
  })
  await runIndependently('utils', 'Node gzip fixture', async () => {
    const restored = await gunzip('H4sIAAAAAAAACvNLLMksS1WoyslMUihJLS6xUniyd8HTpXsV9BXSqzILFPQVUlLTchJLUgF/uKUsKQAAAA==')
    if (restored !== zlibText) throw new Error('Node gzip fixture did not decode to the expected text')
    return restored
  })
  await runIndependently('utils', 'deflate/inflate Base64 round trip', async () => {
    const inputBase64 = 'AAECA/7/8A=='
    const compressed = await deflate(inputBase64, 'base64')
    const restored = await inflate(compressed, 'base64')
    if (restored !== inputBase64) throw new Error('Deflate/inflate changed Base64 bytes')
    return { compressedLength: compressed.length, restored }
  })
  await runIndependently('utils', 'deflate/inflate sync flush round trip', async () => {
    const compressed = await deflate(zlibText, 'utf-8', { finishFlush: 'Z_SYNC_FLUSH' })
    const restored = await inflate(compressed, 'utf-8', { finishFlush: 'Z_SYNC_FLUSH' })
    if (restored !== zlibText) throw new Error('Deflate sync-flush round trip changed the text')
    return { compressedLength: compressed.length, restored }
  })
  await runIndependently('utils', 'gzip/gunzip Base64 round trip', async () => {
    const inputBase64 = 'AAECA/7/8A=='
    const compressed = await gzip(inputBase64, 'base64')
    const restored = await gunzip(compressed, 'base64')
    if (restored !== inputBase64) throw new Error('Gzip/gunzip changed Base64 bytes')
    return { compressedLength: compressed.length, restored }
  })
  await runIndependently('utils', 'gzip/gunzip sync flush round trip', async () => {
    const compressed = await gzip(zlibText, 'utf-8', { finishFlush: 'Z_SYNC_FLUSH' })
    const restored = await gunzip(compressed, 'utf-8', { finishFlush: 'Z_SYNC_FLUSH' })
    if (restored !== zlibText) throw new Error('Gzip sync-flush round trip changed the text')
    return { compressedLength: compressed.length, restored }
  })

  let timeoutId: string | undefined
  try {
    await runIndependently(
      'utils',
      'background timeout',
      async () =>
        new Promise<string>((resolve, reject) => {
          const watchdog = setTimeout(() => reject(new Error('Background timeout did not fire')), 3000)
          timeoutId = setBackgroundTimeout(() => {
            clearTimeout(watchdog)
            resolve('fired')
          }, 80)
        })
    )
  } finally {
    if (timeoutId) clearBackgroundTimeout(timeoutId)
  }

  let ticks = 0
  let intervalId: string | undefined
  try {
    await runIndependently(
      'utils',
      'background interval and clear',
      async () =>
        new Promise<number>((resolve, reject) => {
          const watchdog = setTimeout(() => reject(new Error('Background interval did not fire three times')), 3000)
          intervalId = setBackgroundInterval(() => {
            ticks += 1
            if (ticks !== 3) return
            if (intervalId) clearBackgroundInterval(intervalId)
            clearTimeout(watchdog)
            resolve(ticks)
          }, 80)
        })
    )
  } finally {
    if (intervalId) clearBackgroundInterval(intervalId)
  }

  let cancelledTimerFired = false
  const cancelledId = setBackgroundTimeout(() => {
    cancelledTimerFired = true
  }, 500)
  clearBackgroundTimeout(cancelledId)
  await sleep(600)
  await runIndependently('utils', 'clear background timeout', async () => {
    assertNotTriggered(cancelledTimerFired)
    return 'callback did not fire'
  })

  const downloadUrl = 'https://httpbin.org/bytes/4096'
  await runIndependently('utils', 'download completes with progress', async () => {
    const path = `${Dirs.CacheDir}/download-smoke-${Date.now()}.bin`
    let progressEvents = 0
    await simpleDownload(downloadUrl, path, { onProgress: () => progressEvents++ })
    const data = await readFile(path, 'base64')
    await unlink(path)
    if (!data.length) throw new Error('Downloaded file is empty')
    return { progressEvents, base64Length: data.length }
  })
  await runIndependently('utils', 'download 404 triggers onFail', async () => {
    const path = `${Dirs.CacheDir}/download-smoke-fail-${Date.now()}.bin`
    const statusCode = await new Promise<number | undefined>((resolve, reject) => {
      createDownload({
        url: 'https://httpbin.org/status/404',
        path,
        onFail: (resp) => resolve(resp.statusCode),
        onCompleted: () => reject(new Error('Unexpected completion')),
        onError: reject,
      })
        .then((id) => startDownload(id))
        .catch(reject)
    })
    if (statusCode !== 404) throw new Error(`Unexpected status ${statusCode}`)
    return statusCode
  })
  await runIndependently('utils', 'download can be stopped', async () => {
    const path = `${Dirs.CacheDir}/download-smoke-stop-${Date.now()}.bin`
    await new Promise<void>((resolve, reject) => {
      const watchdog = setTimeout(() => reject(new Error('Download stop event not received')), 10000)
      createDownload({
        url: 'https://httpbin.org/delay/5',
        path,
        onStop: () => {
          clearTimeout(watchdog)
          resolve()
        },
        onCompleted: () => reject(new Error('Unexpected completion')),
      })
        .then((id) => {
          startDownload(id)
          setTimeout(() => stopDownload(id), 300)
        })
        .catch(reject)
    })
    return 'stopped'
  })
}
