import { MEDIA_FILE_TYPES, PIC_FILE_TYPES } from './constants'

export const allowedProxyExtensions = [...MEDIA_FILE_TYPES, ...PIC_FILE_TYPES].map((extension) => `.${extension}`)

export const hopByHopHeaders = [
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]

export const excludedProxyRequestHeaders = [
  ...hopByHopHeaders,
  'host',
  'origin',
  'referer',
  'forwarded',
  'via',
  'x-forwarded-for',
  'x-forwarded-host',
  'x-forwarded-proto',
  'x-real-ip',
  'cookie',
]

export const excludedProxyResponseHeaders = [...hopByHopHeaders, 'set-cookie']
