import type { Encoding } from 'iconv-lite'

export const decodeString = async (buf: Buffer | string) => {
  const { detect } = await import('jschardet')
  const { confidence, encoding } = detect(buf)
  console.log('string encoding', confidence, encoding)
  if (confidence > 0.8) {
    const { decode, encodingExists } = await import('iconv-lite')
    if (encodingExists(encoding)) {
      const str = decode(Buffer.isBuffer(buf) ? buf : Buffer.from(buf), encoding)
      if (str) return str
    }
  }
  return null
}

export const decodeChats = async (buf: Uint8Array | Uint16Array, encoding: Encoding) => {
  const { decode } = await import('iconv-lite')
  return decode(Buffer.from(buf), encoding)
}

export const encodeChats = async (str: string, encoding: Encoding, addBOM = false) => {
  const { encode, encodingExists } = await import('iconv-lite')
  if (!encodingExists(encoding)) throw new Error(`Encoding not supported: ${encoding as string}`)
  return addBOM
    ? encode(str, encoding, {
        addBOM: true,
      })
    : encode(str, encoding)
}
