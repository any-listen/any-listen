import { DEVICE_ID_NAME } from '@any-listen/common/constants'

import { readFile, writeFile } from '@/shared/nativeModules/fileSystem'
import { randomUUID } from '@/shared/nativeModules/utils'

let deviceId = ''

export const initDeviceId = async (dataPath: string) => {
  const filePath = `${dataPath}/${DEVICE_ID_NAME}`
  try {
    deviceId = await readFile(filePath, 'utf-8')
    if (deviceId) return deviceId
  } catch {}
  // eslint-disable-next-line require-atomic-updates
  deviceId = await randomUUID()
  try {
    await writeFile(filePath, deviceId, 'utf-8')
  } catch {}
  return deviceId
}

export const getDeviceId = () => {
  if (!deviceId) throw new Error('Device ID not initialized')
  return deviceId
}
