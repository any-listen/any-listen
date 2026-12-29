/* eslint-disable @typescript-eslint/naming-convention */
import crypto from 'node:crypto'

import { toMD5, toSha256 } from '@any-listen/nodejs'
import { decodeChats, encodeChats } from '@any-listen/nodejs/char'

type TIMEOUT_TYPE = 0 | 1

const timeouts = new Map<string, Map<string, [TIMEOUT_TYPE, NodeJS.Timeout]>>()
export const set_timeout = (extId: string, id: string, type: TIMEOUT_TYPE, ms: number, trigger: () => void) => {
  let extTimers = timeouts.get(extId)
  if (!extTimers) {
    extTimers = new Map()
    timeouts.set(extId, extTimers)
  }
  if (extTimers.has(id)) throw new Error('timeout id already exists')
  // console.log('set_timeout', extId, id, ms)
  extTimers.set(id, [
    type,
    type == 0
      ? setTimeout(() => {
          trigger()
          extTimers.delete(id)
        }, ms)
      : setInterval(() => {
          trigger()
        }, ms),
  ])
}

export const clear_timeout = (extId: string, id: string) => {
  const extTimers = timeouts.get(extId)
  if (!extTimers) return
  const timeout = extTimers.get(id)
  if (!timeout) return
  if (timeout[0] == 0) clearTimeout(timeout[1])
  else clearInterval(timeout[1])
  extTimers.delete(id)
}

export const clearExtensionTimeout = (targetExtId: string) => {
  const extTimers = timeouts.get(targetExtId)
  if (!extTimers) return
  for (const [tid, timeout] of extTimers.entries()) {
    if (timeout[0] == 0) clearTimeout(timeout[1])
    else clearInterval(timeout[1])
    extTimers.delete(tid)
  }
  timeouts.delete(targetExtId)
}

export const utils_str2b64 = (data: string) => {
  if (typeof data != 'string') return ''
  try {
    return Buffer.from(data, 'utf-8').toString('base64')
  } catch {
    return ''
  }
}

export const utils_b642buf = (data: string) => {
  if (typeof data != 'string') return new Uint8Array()
  try {
    return new Uint8Array(Buffer.from(data, 'base64'))
  } catch {
    return new Uint8Array()
  }
}

export const utils_buf2str = (data: Uint8Array) => {
  try {
    return Buffer.from(new Uint8Array(data)).toString('utf-8')
  } catch {
    return ''
  }
}

export const utils_str2buf = (data: string) => {
  if (typeof data != 'string') return new Uint8Array()
  try {
    return new Uint8Array(Buffer.from(data, 'utf-8'))
  } catch {
    return new Uint8Array()
  }
}

export const utils_str2md5 = (data: string) => {
  if (typeof data != 'string') return ''
  try {
    return toMD5(data)
  } catch {
    return ''
  }
}

export const utils_str2sha256 = (data: string) => {
  if (typeof data != 'string') return ''
  try {
    return toSha256(data)
  } catch {
    return ''
  }
}

// const verifyParams = (params: Uint8Array | string) => {
//   return typeof params == 'string' || params instanceof Uint8Array
// }
export const AES_MODE = {
  CBC_128_PKCS7Padding: 'aes-128-cbc',
  ECB_128_PKCS7Padding: 'aes-128-ecb',
  /** deprecated, use ECB_128_PKCS7Padding instead */
  ECB_128_NoPadding: 'aes-128-ecb',
} as const
export const utils_aes_encrypt = (
  mode: AnyListen.ExtensionVM.AES_MODE,
  data: Uint8Array | string,
  key: Uint8Array | string,
  iv: Uint8Array | string
) => {
  // if (!verifyParams(data) || !verifyParams(key) || !verifyParams(iv)) return ''
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!AES_MODE[mode]) return ''
  try {
    let dataBuf = Buffer.from(typeof data == 'string' ? data : new Uint8Array(data))
    let keyBuf = Buffer.from(typeof key == 'string' ? key : new Uint8Array(key))
    let ivBuf = Buffer.from(typeof iv == 'string' ? iv : new Uint8Array(iv))
    const cipher = crypto.createCipheriv(AES_MODE[mode], keyBuf, ivBuf)
    const result = Buffer.concat([cipher.update(dataBuf), cipher.final()]).toString('base64')
    return result
  } catch (err) {
    return ''
  }
}
export const utils_aes_decrypt = (
  mode: AnyListen.ExtensionVM.AES_MODE,
  data: Uint8Array | string,
  key: Uint8Array | string,
  iv: Uint8Array | string,
  encoding: AnyListen.ExtensionVM.EncryptEncoding = 'binary'
) => {
  // if (!verifyParams(data) || !verifyParams(key) || !verifyParams(iv)) return ''
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!AES_MODE[mode]) return ''
  try {
    let dataBuf = Buffer.from(typeof data == 'string' ? data : new Uint8Array(data))
    let keyBuf = Buffer.from(typeof key == 'string' ? key : new Uint8Array(key))
    let ivBuf = Buffer.from(typeof iv == 'string' ? iv : new Uint8Array(iv))
    const cipher = crypto.createDecipheriv(AES_MODE[mode], keyBuf, ivBuf)
    const result = Buffer.concat([cipher.update(dataBuf), cipher.final()]).toString(encoding)
    return result
  } catch (err) {
    return ''
  }
}

export const RSA_PADDING = {
  RSA_PKCS1_OAEP_PADDING: 'RSA_PKCS1_OAEP_PADDING',
  RSA_NO_PADDING: 'RSA_NO_PADDING',
} as const
export const utils_rsa_encrypt = (
  mode: AnyListen.ExtensionVM.RSA_PADDING,
  data: Uint8Array | string,
  key: Uint8Array | string
) => {
  // if (!verifyParams(data) || !verifyParams(key)) return ''
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!RSA_PADDING[mode]) return ''
  try {
    let dataBuf = Buffer.from(typeof data == 'string' ? data : new Uint8Array(data))
    let keyBuf = Buffer.from(typeof key == 'string' ? key : new Uint8Array(key))
    dataBuf = Buffer.concat([Buffer.alloc(128 - dataBuf.length), dataBuf])
    return crypto.publicEncrypt({ key: keyBuf, padding: crypto.constants[RSA_PADDING[mode]] }, dataBuf).toString('base64')
  } catch {
    return ''
  }
}
export const utils_rsa_decrypt = (
  mode: AnyListen.ExtensionVM.RSA_PADDING,
  data: Uint8Array | string,
  key: Uint8Array | string,
  encoding: AnyListen.ExtensionVM.EncryptEncoding = 'binary'
) => {
  // if (!verifyParams(data) || !verifyParams(key)) return ''
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!RSA_PADDING[mode]) return ''
  try {
    let dataBuf = Buffer.from(typeof data == 'string' ? data : new Uint8Array(data))
    let keyBuf = Buffer.from(typeof key == 'string' ? key : new Uint8Array(key))
    dataBuf = Buffer.concat([Buffer.alloc(128 - dataBuf.length), dataBuf])
    return crypto.privateDecrypt({ key: keyBuf, padding: crypto.constants[RSA_PADDING[mode]] }, dataBuf).toString(encoding)
  } catch {
    return ''
  }
}

export const utils_iconv_decode = async (data: Uint8Array | Uint16Array, encoding: string) => {
  return decodeChats(Buffer.from(data), encoding)
}

export const utils_iconv_encode = async (data: string, encoding: string) => {
  if (typeof data != 'string') return new Uint8Array()
  return new Uint8Array(await encodeChats(data, encoding))
}
