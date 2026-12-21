import qs from 'node:querystring'

import {
  FormData,
  getGlobalDispatcher,
  interceptors,
  request as nodeRrequest,
  ProxyAgent,
  setGlobalDispatcher,
  type Dispatcher,
} from 'undici'

const defaultOptions: Options = {
  timeout: 15000,
  headers: {
    'user-agent':
      'Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/69.0.3497.100 Safari/537.36',
  },
  maxRedirect: 5,
  retryNum: 3,
} as const
const redirectDispatcher = interceptors.redirect({ maxRedirections: defaultOptions.maxRedirect })
const dispatchers = [
  interceptors.retry({
    maxRetries: defaultOptions.retryNum,
    minTimeout: 500,
    maxTimeout: 6000,
    timeoutFactor: 2,
    retryAfter: true,
  }),
  // interceptors.responseError(),
] as const
let proxyAgent: ProxyAgent | null = null
let globalDispatcher = getGlobalDispatcher()
const buildDispatcher = (
  redirectDispatcher: Dispatcher.DispatcherComposeInterceptor | null,
  retryNum = defaultOptions.retryNum
) => {
  const otherInterceptors =
    retryNum == defaultOptions.retryNum
      ? dispatchers
      : retryNum
        ? [
            interceptors.retry({
              maxRetries: retryNum,
              minTimeout: 500,
              maxTimeout: 6000,
              timeoutFactor: 2,
              retryAfter: true,
            }),
          ]
        : []
  if (redirectDispatcher) {
    return (proxyAgent ?? globalDispatcher).compose(redirectDispatcher, ...otherInterceptors)
  }
  return (proxyAgent ?? globalDispatcher).compose(...otherInterceptors)
}

setGlobalDispatcher(buildDispatcher(redirectDispatcher))

export const setProxy = (url?: string) => {
  proxyAgent = url ? new ProxyAgent(url) : null
  setGlobalDispatcher(buildDispatcher(redirectDispatcher))
}
export const setProxyByHost = (host?: string, port?: string) => {
  setProxy(host ? `http://${host}:${port}` : undefined)
}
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
  maxRedirect?: number
  signal?: AbortController['signal']
  json?: Record<string, unknown> | unknown[]
  form?: ParamsData
  binary?: Buffer | Uint8Array
  text?: string
  formdata?: Record<string, string | Buffer | Uint8Array>
  xml?: string
  needBody?: boolean
  needRaw?: boolean
  retryNum?: number
}
export interface Response<Res> {
  headers: {
    accept?: string | undefined
    'accept-language'?: string | undefined
    'accept-patch'?: string | undefined
    'accept-ranges'?: string | undefined
    'access-control-allow-credentials'?: string | undefined
    'access-control-allow-headers'?: string | undefined
    'access-control-allow-methods'?: string | undefined
    'access-control-allow-origin'?: string | undefined
    'access-control-expose-headers'?: string | undefined
    'access-control-max-age'?: string | undefined
    'access-control-request-headers'?: string | undefined
    'access-control-request-method'?: string | undefined
    age?: string | undefined
    allow?: string | undefined
    'alt-svc'?: string | undefined
    authorization?: string | undefined
    'cache-control'?: string | undefined
    connection?: string | undefined
    'content-disposition'?: string | undefined
    'content-encoding'?: string | undefined
    'content-language'?: string | undefined
    'content-length'?: string | undefined
    'content-location'?: string | undefined
    'content-range'?: string | undefined
    'content-type'?: string | undefined
    cookie?: string | undefined
    date?: string | undefined
    etag?: string | undefined
    expect?: string | undefined
    expires?: string | undefined
    forwarded?: string | undefined
    from?: string | undefined
    host?: string | undefined
    'if-match'?: string | undefined
    'if-modified-since'?: string | undefined
    'if-none-match'?: string | undefined
    'if-unmodified-since'?: string | undefined
    'last-modified'?: string | undefined
    location?: string | undefined
    origin?: string | undefined
    pragma?: string | undefined
    'proxy-authenticate'?: string | undefined
    'proxy-authorization'?: string | undefined
    'public-key-pins'?: string | undefined
    range?: string | undefined
    referer?: string | undefined
    'retry-after'?: string | undefined
    'sec-websocket-accept'?: string | undefined
    'sec-websocket-extensions'?: string | undefined
    'sec-websocket-key'?: string | undefined
    'sec-websocket-protocol'?: string | undefined
    'sec-websocket-version'?: string | undefined
    'set-cookie'?: string[] | undefined
    'strict-transport-security'?: string | undefined
    tk?: string | undefined
    trailer?: string | undefined
    'transfer-encoding'?: string | undefined
    upgrade?: string | undefined
    'user-agent'?: string | undefined
    vary?: string | undefined
    via?: string | undefined
    warning?: string | undefined
    'www-authenticate'?: string | undefined
  }
  body: Res
  raw: Uint8Array
  statusCode?: number
  statusMessage?: string
  history: string[]
}

const buildRequestBody = (options: Options) => {
  let contentType: string | undefined
  let body: string | Buffer | Uint8Array | FormData | undefined
  if (options.json != null) {
    contentType = CONTENT_TYPE.json
    body = JSON.stringify(options.json)
  } else if (options.form != null) {
    contentType = CONTENT_TYPE.form
    body = qs.stringify(options.form)
  } else if (options.binary != null) {
    contentType = CONTENT_TYPE.binary
    body = options.binary
  } else if (options.formdata != null) {
    const formdata = new FormData()
    // eslint-disable-next-line guard-for-in
    for (const key in options.formdata) {
      formdata.append(key, options.formdata[key])
    }
    contentType = CONTENT_TYPE.formdata
    body = formdata
  } else if (options.xml != null) {
    contentType = CONTENT_TYPE.xml
    body = options.xml
  } else if (options.text != null) {
    contentType = CONTENT_TYPE.text
    body = options.text
  }
  const headers: NonNullable<Options['headers']> = { ...defaultOptions.headers }
  for (let [key, value] of Object.entries(options.headers ?? {})) {
    key = key.toLowerCase()
    if (key == 'content-type') contentType = Array.isArray(value) ? value.join(', ') : value
    else headers[key] = Array.isArray(value) ? value.join(', ') : value
  }
  if (contentType) headers['content-type'] = contentType
  return [headers, body] as const
}

const buildRequestDispatcher = (options: Options) => {
  let dispatcher: Dispatcher.ComposedDispatcher | undefined

  if (options.maxRedirect != null) {
    if (options.maxRedirect != defaultOptions.maxRedirect) {
      if (options.maxRedirect) {
        dispatcher = buildDispatcher(interceptors.redirect({ maxRedirections: options.maxRedirect }), options.retryNum)
      } else {
        dispatcher = buildDispatcher(null, options.retryNum)
      }
    }
  }
  if (dispatcher == null && options.retryNum != null) {
    dispatcher = buildDispatcher(
      options.maxRedirect == 0
        ? null
        : interceptors.redirect({ maxRedirections: options.maxRedirect ?? defaultOptions.maxRedirect }),
      options.retryNum
    )
  }
  return dispatcher
}

export type NeedBodyType = Dispatcher.ResponseData['body']

export const request = async <T = unknown>(url: string, options: Options = {}): Promise<Response<T>> => {
  const method = options.method?.toUpperCase() ?? 'GET'
  const timeout = options.timeout ?? defaultOptions.timeout
  const [headers, body] = buildRequestBody(options)
  // console.log(url, headers)
  // console.log(url, {
  //   method,
  //   bodyTimeout: timeout,
  //   headersTimeout: timeout,
  //   headers,
  //   query: options.query,
  //   body,
  //   signal: options.signal,
  //   dispatcher: buildRequestDispatcher(options),
  // })
  return nodeRrequest(url, {
    method,
    bodyTimeout: timeout,
    headersTimeout: timeout,
    headers,
    query: options.query,
    body,
    signal: options.signal,
    dispatcher: buildRequestDispatcher(options),
  }).then(async (response) => {
    const history: string[] = (response.context as { history?: URL[] } | null)?.history?.map((h) => h.href) ?? [url]
    if (options.needBody) {
      return {
        headers: response.headers,
        statusCode: response.statusCode,
        body: response.body as unknown as T,
        history,
      } satisfies Omit<Response<T>, 'raw'> as Response<T>
    }
    if (options.needRaw) {
      return {
        headers: response.headers,
        statusCode: response.statusCode,
        raw: await response.body.bytes(),
        history,
      } satisfies Omit<Response<T>, 'body'> as Response<T>
    }
    // console.log(response)
    let body = (await response.body.text()) as T
    if (!headers['content-type'] || headers['content-type'].includes(CONTENT_TYPE.json)) {
      try {
        body = JSON.parse(body as string) as T
      } catch {}
    }
    return {
      body,
      headers: response.headers,
      statusCode: response.statusCode,
      history,
    } satisfies Omit<Response<T>, 'raw'> as Response<T>
  })
}

export const verifyResource = async (url: string, opts: Options = {}) => {
  const resp = await request(url, {
    ...opts,
    timeout: opts.timeout ?? 5000,
    retryNum: 0,
    headers: {
      ...(opts.headers ?? {}),
      Range: 'bytes=0-1',
    },
  })
  // console.log('resp', url, resp.statusCode)
  if (!resp.statusCode || resp.statusCode < 200 || resp.statusCode >= 300) {
    throw new Error(`verify proxy request failed: [${url}] ${resp.statusCode}`)
  }
}

export const verifyResourceBoolean = async (url: string, opts: Options = {}) => {
  return verifyResource(url, opts)
    .then(() => true)
    .catch(() => false)
}
