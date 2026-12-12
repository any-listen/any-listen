export const KEY_PREFIX = {
  publicKeyStart: '-----BEGIN PUBLIC KEY-----',
  publicKeyEnd: '-----END PUBLIC KEY-----',
  privateKeyStart: '-----BEGIN PRIVATE KEY-----',
  privateKeyEnd: '-----END PRIVATE KEY-----',
} as const

export const MAX_NATIVE_CALL_DATA_SIZE = 10 * 1024 * 1024
