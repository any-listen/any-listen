import { NativeEventEmitter } from 'react-native'

import Utils from './NativeUtils'

export interface Options {
  /** The URL to download from */
  url: string
  /** The local path to save the downloaded file */
  path: string
  /** The HTTP method to use for the request */
  method?: 'get' | 'head' | 'delete' | 'patch' | 'post' | 'put'
  headers?: Record<string, string>
  /** Progress emit interval in milliseconds (default: 200) */
  progressInterval?: number
  /** Connection timeout in milliseconds (default: 30000) */
  connectionTimeout?: number
  /** Read timeout in milliseconds (default: 30000) */
  readTimeout?: number
  onCompleted?: () => void
  onError?: (error: Error) => void
  onFail?: (response: { body: unknown; statusMessage?: string; statusCode?: number; headers?: Record<string, string> }) => void
  /** Called after the HTTP response is received (before body download) */
  onResponse?: (response: DownloadResponse) => void
  onStart?: () => void
  onStop?: () => void
  onProgress?: (progress: { percent: number; bytesPerSecond: number; downloaded: number; total: number }) => void
}
export interface DownloadResponse {
  statusCode: number
  statusMessage?: string
  headers?: Record<string, string>
}
const tasks = new Map<string, Options>()

type DownloadEvent = { id?: unknown; type?: string } & Record<string, unknown>

const parseBody = (body: unknown) => {
  if (typeof body != 'string') return body
  try {
    return JSON.parse(body) as unknown
  } catch {
    return body
  }
}

new NativeEventEmitter().addListener('UtilsDownloader', (...args: readonly unknown[]) => {
  const event = args[0] as DownloadEvent | undefined
  if (typeof event?.id != 'string') return
  const task = tasks.get(event.id)
  if (!task) return
  switch (event.type) {
    case 'start':
      task.onStart?.()
      break
    case 'response':
      task.onResponse?.({
        statusCode: Number(event.statusCode),
        statusMessage: event.statusMessage as string | undefined,
        headers: event.headers as Record<string, string> | undefined,
      })
      break
    case 'progress': {
      const downloaded = Number(event.downloaded)
      const total = Number(event.total)
      task.onProgress?.({
        percent: total > 0 ? (downloaded / total) * 100 : 0,
        bytesPerSecond: Number(event.bytesPerSecond),
        downloaded,
        total,
      })
      break
    }
    case 'completed':
      tasks.delete(event.id)
      task.onCompleted?.()
      break
    case 'fail':
      tasks.delete(event.id)
      task.onFail?.({
        body: parseBody(event.body),
        statusMessage: event.statusMessage as string | undefined,
        statusCode: event.statusCode as number | undefined,
        headers: event.headers as Record<string, string> | undefined,
      })
      break
    case 'stop':
      tasks.delete(event.id)
      task.onStop?.()
      break
    case 'error':
      tasks.delete(event.id)
      task.onError?.(new Error(String(event.message)))
      break
    default:
      break
  }
})

/**
 *
 * @param options The download options
 * @returns download task id
 */
export const createDownload = async (options: Options): Promise<string> => {
  const { url, path, method, headers, progressInterval, connectionTimeout, readTimeout } = options
  const id = Utils.createDownload({ url, path, method, headers, progressInterval, connectionTimeout, readTimeout })
  tasks.set(id, options)
  return id
}

export const startDownload = (id: string) => {
  Utils.startDownload(id)
}

export const stopDownload = (id: string) => {
  Utils.stopDownload(id)
}

export interface SimpleDownloadOptions {
  onProgress: Options['onProgress']
  onResponse: Options['onResponse']
  headers: Options['headers']
  progressInterval: Options['progressInterval']
  connectionTimeout: Options['connectionTimeout']
  readTimeout: Options['readTimeout']
  signal?: AbortSignal
}
export const simpleDownload = async (url: string, path: string, options: Partial<SimpleDownloadOptions> = {}) => {
  return new Promise<void>((resolve, reject) => {
    void createDownload({
      url,
      path,
      headers: options.headers,
      onProgress: options.onProgress,
      onResponse: options.onResponse,
      onCompleted() {
        resolve()
      },
      onError(err) {
        reject(err)
      },
      onFail(resp) {
        reject(new Error(`request error: ${resp.statusMessage}`))
      },
      onStop() {
        reject(new Error('request stopped'))
      },
    })
      .then((id) => {
        if (options.signal) {
          if (options.signal.aborted) {
            stopDownload(id)
            return
          }
          options.signal.addEventListener(
            'abort',
            () => {
              stopDownload(id)
            },
            { once: true }
          )
        }
        startDownload(id)
      })
      .catch((err) => {
        reject(err as Error)
      })
  })
}
