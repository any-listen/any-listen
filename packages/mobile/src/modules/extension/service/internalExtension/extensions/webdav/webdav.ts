import { isLikelyGarbage } from '@any-listen/common/utils'
import { fromByteArray } from 'react-native-quick-base64'

import { i18n } from '@/i18n'
import { createRemoteMetadataParser } from '@/shared/music'
import { extnameRaw } from '@/shared/nativeModules/fileSystem'
import { decodeString } from '@/shared/nativeModules/utils/decodeString'
import { sleep } from '@/shared/tools'
import { WebDAVClient } from '@/shared/webdav-client'

import { hostContext, logcat } from './shared'
import { debugLog, getEnabledCache, savePassword } from './utils'

export interface WebDAVClientOptions {
  url: string
  username: string
  password?: string
  path: string
}

export type { WebDAVClient, WebDAVFileItem, WebDAVItem } from '@/shared/webdav-client'

export const createWebDAVClient = (options: WebDAVClientOptions) => {
  return new WebDAVClient({
    baseUrl: options.url,
    username: options.username,
    password: options.password,
    onError(err) {
      logcat.error('WebDAVClient', err)
    },
    async onDebugLog(logMessage) {
      void debugLog(logMessage)
    },
  })
}

export const buildWebDAVError = (options: WebDAVClientOptions, err: Error) => {
  const msg = err.message
  if (msg.startsWith('401')) {
    if (!options.password) {
      return Error(i18n.t('exts.webdav.form.error.no_password'))
    }
    return Error(i18n.t('exts.webdav.form.error.invalid_password'))
  }
  return err
}

export const setPassword = async (options: WebDAVClientOptions) => {
  const password = await hostContext.showInputBox({
    placeholder: i18n.t('exts.webdav.form.input.password_placeholder'),
    // password: true,
    title: i18n.t('exts.webdav.form.input.password_title'),
    prompt: options.password
      ? i18n.t('exts.webdav.form.error.invalid_password_prompt')
      : i18n.t('exts.webdav.form.error.no_password_prompt'),
    async validateInput(value) {
      const webDAVClient = createWebDAVClient({ ...options, password: value })
      return webDAVClient
        .ls(options.path)
        .then(() => {
          return null
        })
        .catch(async (err: Error) => {
          const msg = err.message
          if (msg.startsWith('401')) {
            if (!value) return i18n.t('exts.webdav.form.error.no_password_prompt')
            return i18n.t('exts.webdav.form.error.invalid_password_prompt')
          }
          return null
        })
    },
  })
  await savePassword(options.url, options.username, password).catch((err) => {
    logcat.error('setPassword error', err)
    throw err
  })
  options.password = password
}

export const testDir = async (options: WebDAVClientOptions) => {
  const webDAVClient = createWebDAVClient(options)
  await webDAVClient.ls(options.path).catch(async (err: Error) => {
    const msg = err.message
    if (msg.startsWith('401')) {
      if ((await setPassword(options).catch(() => 1)) !== 1) {
        await sleep(500)
        return testDir(options)
      }
      if (!options.password) {
        throw Error(i18n.t('exts.webdav.form.error.test_no_password'))
      }
      throw Error(i18n.t('exts.webdav.form.error.test_invalid_password'))
    }
    throw buildWebDAVError(options, err)
  })
}

let parseRemoteMetadata: ReturnType<typeof createRemoteMetadataParser>
const parseFileMetadata = async (webDAVClient: WebDAVClient, path: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  parseRemoteMetadata ||= createRemoteMetadataParser()
  const [url, options] = webDAVClient.getRequestOptions(path)
  const headers = options.headers ? { ...options.headers } : {}
  for (const [k, v] of Object.entries(headers)) {
    if (typeof v === 'string') continue
    headers[k] = String(v)
  }
  return parseRemoteMetadata(url, headers as Record<string, string>)
}

const buildMetaLog = (meta: Awaited<ReturnType<typeof parseFileMetadata>>) => {
  if (!meta) return 'meta is null'
  const { pic, ...rest } = meta
  return `${JSON.stringify(rest)}, pic: ${pic ? `format: ${pic.format}, size: ${pic.data.length}` : 'null'}`
}
export const parseMusicMetadata = async (options: WebDAVClientOptions, path: string) => {
  const metadata = await parseFileMetadata(createWebDAVClient(options), path)
  void debugLog(`metadata: ${buildMetaLog(metadata)}`)
  return metadata
}

// const checkFile = async (webDAVClient: WebDAVClient, path: string) => {
//   return webDAVClient
//     .getPartial(path, 0, 1)
//     .then(() => true)
//     .catch(() => false)
// }

export const getMusicUrl = async (options: WebDAVClientOptions, path: string) => {
  if (!path || typeof path !== 'string') throw new Error('invalid path')
  const webDAVClient = createWebDAVClient(options)
  const [url, reqOpts] = webDAVClient.getRequestOptions(path)
  return hostContext.createProxyUrl(url, reqOpts, await getEnabledCache()).catch((err) => {
    logcat.error('create proxy url error', err)
    throw err
  })
}

const tryPicExt = ['.jpg', '.jpeg', '.png'] as const
const getDirCoverPic = async (webDAVClient: WebDAVClient, path: string) => {
  const filePath = new RegExp(`\\${extnameRaw(path)}$`)
  for await (const ext of tryPicExt) {
    const picPath = path.replace(filePath, ext)
    const [url, reqOpts] = webDAVClient.getRequestOptions(picPath)
    const picUrl = await hostContext.createProxyUrl(url, reqOpts, await getEnabledCache()).catch(() => null)
    if (picUrl) return picPath
  }
  return null
}
const getDirNamePic = async (webDAVClient: WebDAVClient, path: string) => {
  const filePath = new RegExp(`\\${extnameRaw(path)}$`)
  for await (const ext of tryPicExt) {
    const picPath = path.replace(filePath, ext)
    const [url, reqOpts] = webDAVClient.getRequestOptions(picPath)
    const picUrl = await hostContext.createProxyUrl(url, reqOpts, await getEnabledCache()).catch(() => null)
    if (picUrl) return picPath
  }
  return null
}
export const getMusicPic = async (options: WebDAVClientOptions, path: string) => {
  const webDAVClient = createWebDAVClient(options)
  let pic = await getDirNamePic(webDAVClient, path)
  if (pic) return pic

  const metadata = await parseFileMetadata(webDAVClient, path)
  if (metadata?.pic) {
    const filePath = new RegExp(`\\${extnameRaw(path)}$`)
    const [type, ext] = metadata.pic.format.split('/')
    if (type == 'image') {
      const [url] = webDAVClient.getRequestOptions(path.replace(filePath, `.${ext}`))
      return hostContext.writeProxyCache(url, metadata.pic.data, 'base64')
    }
  }

  pic = await getDirCoverPic(webDAVClient, path)
  if (pic) return pic
  throw new Error('get pic failed')
}

export const getMusicLyric = async (options: WebDAVClientOptions, path: string) => {
  const webDAVClient = createWebDAVClient(options)
  const lrcPath = path.replace(new RegExp(`\\${extnameRaw(path)}$`), '.lrc')

  const data = await webDAVClient.get(lrcPath).catch(() => null)
  if (data) {
    const lrc = await decodeString(fromByteArray(data))
    console.log('Decoded lyric:', lrc)
    if (lrc && !isLikelyGarbage(lrc)) return lrc
  }

  const metadata = await parseFileMetadata(webDAVClient, path)
  return metadata?.lyric || null
}
