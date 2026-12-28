import { cloneData } from '@any-listen/common/utils'
import { fromByteArray } from 'react-native-quick-base64'

import { request as rawRequest } from '@/shared/request'

type RequestOptions = Omit<AnyListen.IPCExtension.RequestOptions, 'signal'> & { requestKey?: string }
type Response<Resp> = AnyListen.IPCExtension.Response<Resp>
// type RespCallback<Resp> = AnyListen.IPCExtension.RespCallback<Resp>

const requestSignalMap = new Map<string, AbortController>()
const request = async <Resp = unknown>(url: string, options?: RequestOptions): Promise<Response<Resp>> => {
  options ??= {}
  options = cloneData(options)
  let signal: AbortSignal | undefined
  if (options.requestKey) {
    const controller = new AbortController()
    requestSignalMap.set(options.requestKey, controller)
    signal = controller.signal
  }
  return rawRequest<Resp>(url, {
    signal,
    method: options.method,
    headers: options.headers,
    query: options.query,
    json: options.json,
    form: options.form,
    binary: options.binary,
    formdata: options.formdata,
    needRaw: options.needRaw,
    text: options.text,
    xml: options.xml,
    timeout: options.timeout,
    // RN 使用 OkHttp 自动跟随重定向且无法关闭，maxRedirect 在移动端不生效
  })
    .then((resp) => {
      // console.log(resp.body)
      return {
        body: resp.body,
        headers: resp.headers,
        raw: (options.needRaw ? fromByteArray(resp.raw) : undefined) as unknown as Uint8Array,
        statusCode: resp.statusCode,
        history: resp.history,
      }
    })
    .finally(() => {
      if (options.requestKey) requestSignalMap.delete(options.requestKey)
    })
}
const cancelRequest = (requestKey: string) => {
  const controller = requestSignalMap.get(requestKey)
  if (!controller) return
  controller.abort()
  requestSignalMap.delete(requestKey)
}

export const createRequest = (extension: AnyListen.Extension.Extension) => {
  const req = {
    request,
    cancelRequest,
  } as const
  if (extension.grant.includes('internet')) return req
  return {} as unknown as typeof req
}
