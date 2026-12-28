import { gzip, gunzip } from '@/shared/nativeModules/utils'
const COMPRESS_THRESHOLD = 4096

export const encodeData = async (data: string): Promise<string> => {
  const originalSize = data.length
  if (originalSize <= COMPRESS_THRESHOLD) return data
  const compressed = await gzip(data, 'utf-8')
  if (compressed.length >= originalSize) return data
  return `cg_${compressed}`
}

export const decodeData = async (data: Uint8Array): Promise<string> => {
  const text = new TextDecoder().decode(data)
  return text.startsWith('cg_') ? gunzip(text.replace('cg_', ''), 'utf-8') : text
}

export const buildSnapshotFileName = (key: string) => {
  return `${Date.now()}_${key}`
}
export const parseSnapshotFileName = (fileName: string) => {
  return fileName.replace(/^\d+_/, '')
}
