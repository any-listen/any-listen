import { clearBackgroundTimeout, setBackgroundTimeout } from './nativeModules/utils'

export const defaultHeaders = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/69.0.3497.100 Safari/537.36',
} as const

const defaultOptions = {
  timeout: 15000,
  headers: defaultHeaders as Record<string, string>,
  maxRedirect: 5,
} as const

const CONTENT_TYPE = {
  json: 'application/json',
  form: 'application/x-www-form-urlencoded',
  text: 'text/plain',
  formdata: 'multipart/form-data',
  xml: 'application/xml',
  binary: 'application/octet-stream',
} as const

type ParamsData = Record<string, string | number | null | undefined | boolean>

export interface Options {
  method?:
    | 'GET'
    | 'HEAD'
    | 'POST'
    | 'PUT'
    | 'DELETE'
    | 'OPTIONS'
    | 'PATCH'
    | 'PROPFIND'
    | 'COPY'
    | 'MOVE'
    | 'MKCOL'
    | 'PROPPATCH'
    | 'QUOTA'
    | 'LOCK'
    | 'UNLOCK'
  query?: ParamsData
  headers?: Record<string, string | string[]>
  timeout?: number
  /**
   * 最大重定向次数。
   *
   * RN 使用 OkHttp 自动跟随重定向且无法关闭，因此该选项在移动端不生效，
   * 仅保留以与 Node 版接口一致；重定向后的地址可从 `Response.history` 获取。
   */
  maxRedirect?: number
  signal?: AbortSignal
  json?: Record<string, unknown> | unknown[]
  form?: ParamsData
  binary?: Uint8Array
  text?: string
  formdata?: Record<string, string | Uint8Array>
  xml?: string
  /** 流式响应体（Node 版返回 stream），移动端不支持 */
  needBody?: boolean
  needRaw?: boolean
}

export interface Response<Res> {
  headers: Record<string, string | undefined>
  body: Res
  raw: Uint8Array
  statusCode?: number
  statusMessage?: string
  history: string[]
}

const encodeParams = (params: ParamsData) =>
  Object.entries(params)
    .filter(([, v]) => v != null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&')

const buildUrl = (url: string, query?: ParamsData) => {
  if (!query) return url
  const qs = encodeParams(query)
  if (!qs) return url
  const hashIndex = url.indexOf('#')
  const hash = hashIndex < 0 ? '' : url.slice(hashIndex)
  const base = hashIndex < 0 ? url : url.slice(0, hashIndex)
  return `${base}${base.includes('?') ? '&' : '?'}${qs}${hash}`
}

const buildRequestBody = (options: Options) => {
  let contentType: string | undefined
  let body: string | Uint8Array | FormData | undefined
  if (options.json != null) {
    contentType = CONTENT_TYPE.json
    body = JSON.stringify(options.json)
  } else if (options.form != null) {
    contentType = CONTENT_TYPE.form
    body = encodeParams(options.form)
  } else if (options.binary != null) {
    contentType = CONTENT_TYPE.binary
    body = options.binary
  } else if (options.formdata != null) {
    const formdata = new FormData()
    for (const [key, value] of Object.entries(options.formdata)) {
      // RN 的 FormData 只支持字符串或本地文件描述对象，不支持直接传二进制
      if (typeof value != 'string') throw new Error(`The formdata field "${key}" must be a string on React Native`)
      formdata.append(key, value)
    }
    // 与 Node 版一致：显式声明 multipart/form-data，boundary 由原生追加
    contentType = CONTENT_TYPE.formdata
    body = formdata
  } else if (options.xml != null) {
    contentType = CONTENT_TYPE.xml
    body = options.xml
  } else if (options.text != null) {
    contentType = CONTENT_TYPE.text
    body = options.text
  }
  const headers: Record<string, string> = { ...defaultOptions.headers }
  for (let [key, value] of Object.entries(options.headers ?? {})) {
    key = key.toLowerCase()
    if (key == 'content-type') contentType = Array.isArray(value) ? value.join(', ') : value
    else headers[key] = Array.isArray(value) ? value.join(', ') : value
  }
  if (contentType) headers['content-type'] = contentType
  return [headers, body] as const
}

const createAbortError = () => {
  const err = new Error('Aborted')
  err.name = 'AbortError'
  return err
}

const parseResponseHeaders = (rawHeaders: string | null | undefined) => {
  const result: Record<string, string | undefined> = {}
  if (!rawHeaders) return result
  for (const line of rawHeaders.split(/\r?\n/)) {
    const index = line.indexOf(':')
    if (index <= 0) continue
    const key = line.slice(0, index).trim().toLowerCase()
    const value = line.slice(index + 1).trim()
    if (!key || !value) continue
    result[key] = result[key] ? `${result[key]}, ${value}` : value
  }
  return result
}

interface XhrRequestOptions {
  method: string
  headers: Record<string, string>
  body?: string | Uint8Array | FormData
  timeout: number
  needRaw: boolean
  signal?: AbortSignal
}

interface XhrResponse {
  status: number
  statusText: string
  headers: Record<string, string | undefined>
  /** 重定向后的最终地址（无重定向时为请求地址） */
  url: string
  text?: string
  raw?: Uint8Array
}

/**
 * 使用 XMLHttpRequest 发送请求。
 *
 * 相比 `fetch`（whatwg-fetch 的 polyfill + Response 封装），
 * XHR 直接消费原生 Networking 事件，少一层 JS 封装，
 * 且可以直接使用原生超时（`xhr.timeout`）。
 */
const sendXhrRequest = async (url: string, options: XhrRequestOptions): Promise<XhrResponse> =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    let timer: string | null = null
    let settled = false

    const cleanup = () => {
      if (timer) clearBackgroundTimeout(timer)
      options.signal?.removeEventListener('abort', onSignalAbort)
    }
    const settle = (handler: () => void) => {
      if (settled) return
      settled = true
      cleanup()
      handler()
    }
    const onSignalAbort = () => {
      xhr.abort()
    }

    xhr.onload = () => {
      settle(() => {
        // console.log('XHR loaded:', url)
        const headers = parseResponseHeaders(xhr.getAllResponseHeaders())
        // 原生回传的是 OkHttp 重定向后的最终地址
        const responseUrl = xhr.responseURL || url
        if (options.needRaw) {
          const buffer = xhr.response as ArrayBuffer | null
          resolve({
            status: xhr.status,
            statusText: xhr.statusText,
            headers,
            url: responseUrl,
            raw: new Uint8Array(buffer ?? new ArrayBuffer(0)),
          })
          return
        }
        resolve({
          status: xhr.status,
          statusText: xhr.statusText,
          headers,
          url: responseUrl,
          text: xhr.responseText,
        })
      })
    }
    xhr.onerror = () => {
      settle(() => reject(new TypeError('Network request failed')))
    }
    // 超时与取消统一按取消处理，保持原先 fetch + AbortController 的行为
    xhr.ontimeout = () => {
      settle(() => reject(createAbortError()))
    }
    xhr.onabort = () => {
      settle(() => reject(createAbortError()))
    }

    if (options.signal?.aborted) {
      settle(() => reject(createAbortError()))
      return
    }
    options.signal?.addEventListener('abort', onSignalAbort)

    try {
      console.log('Fetching URL:', url)
      xhr.open(options.method, url, true)
      for (const [key, value] of Object.entries(options.headers)) {
        xhr.setRequestHeader(key, value)
      }
      if (options.needRaw) xhr.responseType = 'arraybuffer'
      // 原生超时（后台也不会被系统暂停的 JS 定时器影响）
      xhr.timeout = options.timeout
      if (options.timeout > 0) {
        // 兜底：原生超时未生效时用原生后台定时器中断请求
        timer = setBackgroundTimeout(() => {
          xhr.abort()
        }, options.timeout)
      }
      xhr.send(options.body ?? null)
    } catch (error) {
      settle(() => reject(error instanceof Error ? error : new Error(String(error))))
    }
  })

export const request = async <T = unknown>(url: string, options: Options = {}): Promise<Response<T>> => {
  if (options.needBody) throw new Error('The `needBody` option is not supported on React Native, use `needRaw` instead')
  const method = options.method?.toUpperCase() ?? 'GET'
  const timeout = options.timeout ?? defaultOptions.timeout
  const [headers, body] = buildRequestBody(options)
  const finalUrl = buildUrl(url, options.query)
  const res = await sendXhrRequest(finalUrl, {
    method,
    headers,
    body,
    timeout,
    needRaw: !!options.needRaw,
    signal: options.signal,
  })
  const base = {
    headers: res.headers,
    statusCode: res.status,
    statusMessage: res.statusText,
    history: res.url && res.url != finalUrl ? [url, res.url] : [url],
  }
  if (options.needRaw) return { ...base, raw: res.raw! } as Response<T>
  let respBody = (res.text ?? '') as T
  const contentType = headers['content-type']
  if (!contentType || contentType.includes(CONTENT_TYPE.json)) {
    try {
      respBody = JSON.parse(respBody as string) as T
    } catch {}
  }
  return { ...base, body: respBody } as Response<T>
}

export const verifyResource = async (url: string, opts: Options = {}) => {
  const resp = await request(url, {
    ...opts,
    timeout: opts.timeout ?? 5000,
    needRaw: true,
    headers: {
      ...(opts.headers ?? {}),
      Range: 'bytes=0-1',
    },
  })
  if (!resp.statusCode || resp.statusCode < 200 || resp.statusCode >= 300) {
    throw new Error(`verify proxy request failed: [${url}] ${resp.statusCode}`)
  }
}

export const verifyResourceBoolean = async (url: string, opts: Options = {}) => {
  return verifyResource(url, opts)
    .then(() => true)
    .catch(() => false)
}
