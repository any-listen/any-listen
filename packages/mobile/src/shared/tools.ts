import { generateIdSimple, dateFormat } from '@any-listen/common/common'
import { CANCELED_ERROR_MSG } from '@any-listen/common/constants'
import { buildRealPublicPath } from '@any-listen/common/tools'
// import ExtraDimensions from 'react-native-extra-dimensions-android'
// import Clipboard from '@react-native-clipboard/clipboard'
import { Platform, Linking, Alert, Appearance, PermissionsAndroid, type Permission, StyleSheet } from 'react-native'
import { stringMd5 } from 'react-native-quick-md5'

import { appState } from '@/app'
import { windowSizeTools } from '@/app/windowSizeTools'
import { showSimpleConfirmModal } from '@/components/apis/dialog'
import { showNotify } from '@/components/apis/notify'
import { i18n } from '@/i18n'
import { closeDB } from '@/modules/dbService/db'
import { exitApp as utilExitApp } from '@/shared/nativeModules/app'
import {
  isIgnoringBatteryOptimization,
  isNotificationsEnabled,
  requestNotificationPermission,
  requestIgnoreBatteryOptimization,
  // shareText,
} from '@/shared/nativeModules/app'
import {
  type FileType,
  gzipFile,
  joinPath,
  readFile,
  selectFiles,
  selectManagedFolder,
  unGzipFile,
  unlink,
  writeFile,
} from '@/shared/nativeModules/fileSystem'
import { clearBackgroundTimeout, setBackgroundTimeout } from '@/shared/nativeModules/utils'
import { getData, removeData, setData } from '@/shared/storage'
import { stopPlayer } from '@/viewModules/player/store/playerActions'

import { storageDataPrefix } from './constants'
import { scaleSizeH, scaleSizeW, setSpText } from './pixelRatio'
import { verifyResourceBoolean } from './request'

export const isAndroid = Platform.OS === 'android'
// @ts-expect-error
export const osVer = Platform.constants.Release as string

export const checkStoragePermissions = async () => PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE)

export const requestStoragePermission = async () => {
  const isGranted = await checkStoragePermissions()
  if (isGranted) return isGranted

  try {
    const granted = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
    ])
    // console.log(granted)
    // console.log(Object.values(granted).every(r => r === PermissionsAndroid.RESULTS.GRANTED))
    // console.log(PermissionsAndroid.RESULTS)
    const granteds = Object.values(granted)
    return granteds.every((r) => r === PermissionsAndroid.RESULTS.GRANTED)
      ? true
      : granteds.includes(PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN)
        ? null
        : false
    // if (granted === PermissionsAndroid.RESULTS.GRANTED) {
    //   console.log('You can use the storage')
    // } else {
    //   console.log('Storage permission denied')
    // }
  } catch (err: any) {
    // console.warn(err)
    return false
  }
}

const LOCAL_NETWORK_PERMISSION = 'android.permission.ACCESS_LOCAL_NETWORK' as Permission
let localNetworkPermissionPromise: Promise<boolean> | null = null

export const checkLocalNetworkPermission = async () => {
  if (!isAndroid || Number(Platform.Version) < 37) return true
  return PermissionsAndroid.check(LOCAL_NETWORK_PERMISSION)
}

export const requestLocalNetworkPermission = async () => {
  if (!isAndroid || Number(Platform.Version) < 37) return true
  if (await checkLocalNetworkPermission()) return true
  if (localNetworkPermissionPromise) return localNetworkPermissionPromise
  localNetworkPermissionPromise = (async () => {
    try {
      const granted = await PermissionsAndroid.request(LOCAL_NETWORK_PERMISSION)
      return granted === PermissionsAndroid.RESULTS.GRANTED
    } catch {
      return false
    } finally {
      localNetworkPermissionPromise = null
    }
  })()
  return localNetworkPermissionPromise
}

export const openUrl = async (url: string): Promise<void> => Linking.canOpenURL(url).then(async () => Linking.openURL(url))

let isDestroying = false
export const exitApp = async () => {
  if (isDestroying) return
  isDestroying = true
  await Promise.all([
    // hideDesktopLyric(),
    stopPlayer(),
    // hideDesktopLyricView(),
  ]).finally(async () => {
    closeDB()
    isDestroying = false
    await utilExitApp()
  })
}

export const handleSaveFile = async (path: string, data: unknown) => {
  const tempFilePath = `${appState.tempDataPath}/${generateIdSimple()}.json`
  try {
    await writeFile(tempFilePath, JSON.stringify(data))
    await gzipFile(tempFilePath, path)
  } finally {
    await unlink(tempFilePath)
  }
}
export const handleReadFile = async <T = unknown>(path: string): Promise<T> => {
  let isJSON = path.endsWith('.json')
  let data: string
  if (isJSON) {
    data = await readFile(path)
  } else {
    const tempFilePath = `${appState.tempDataPath}/${generateIdSimple()}.json`
    try {
      await unGzipFile(path, tempFilePath)
      data = await readFile(tempFilePath)
    } finally {
      await unlink(tempFilePath)
    }
  }
  return JSON.parse(data) as T
}

export const confirmDialog = async ({
  title = '',
  message = '',
  cancelButtonText = i18n.t('btn_cancel'),
  confirmButtonText = i18n.t('confirm_button_text'),
  bgClose = true,
}) => {
  return new Promise<boolean>((resolve) => {
    Alert.alert(
      title,
      message,
      [
        {
          text: cancelButtonText,
          onPress() {
            resolve(false)
          },
        },
        {
          text: confirmButtonText,
          onPress() {
            resolve(true)
          },
        },
      ],
      {
        cancelable: bgClose,
        onDismiss() {
          resolve(false)
        },
      }
    )
  })
}

// export const clipboardWriteText = (str: string) => {
//   Clipboard.setString(str)
// }

export const checkNotificationPermission = async () => {
  const isHide = await getData(storageDataPrefix.notificationTipEnable)
  if (isHide != null) return
  const enabled = await isNotificationsEnabled()
  if (enabled) return
  return new Promise<void>((resolve) => {
    Alert.alert(i18n.t('notifications_check_title'), i18n.t('notifications_check_tip'), [
      {
        text: i18n.t('never_show'),
        onPress: () => {
          void setData(storageDataPrefix.notificationTipEnable, '1')
          showNotify(i18n.t('disagree_tip'))
          resolve()
        },
      },
      {
        text: i18n.t('disagree'),
        onPress: () => {
          showNotify(i18n.t('disagree_tip'))
          resolve()
        },
      },
      {
        text: i18n.t('agree_go'),
        onPress: () => {
          requestAnimationFrame(() => {
            void requestNotificationPermission().then((result) => {
              if (!result) showNotify(i18n.t('disagree_tip'))
              resolve()
            })
          })
        },
      },
    ])
  })
}

export const checkIgnoringBatteryOptimization = async () => {
  const isHide = await getData(storageDataPrefix.ignoringBatteryOptimizationTipEnable)
  if (isHide != null) return
  const enabled = await isIgnoringBatteryOptimization()
  if (enabled) return
  return new Promise<void>((resolve) => {
    Alert.alert(i18n.t('ignoring_battery_optimization_check_title'), i18n.t('ignoring_battery_optimization_check_tip'), [
      {
        text: i18n.t('never_show'),
        onPress: () => {
          void setData(storageDataPrefix.ignoringBatteryOptimizationTipEnable, '1')
          showNotify(i18n.t('disagree_tip'))
          resolve()
        },
      },
      {
        text: i18n.t('disagree'),
        onPress: () => {
          showNotify(i18n.t('disagree_tip'))
          resolve()
        },
      },
      {
        text: i18n.t('agree_to'),
        onPress: () => {
          requestAnimationFrame(() => {
            void requestIgnoreBatteryOptimization().then((result) => {
              if (!result) showNotify(i18n.t('disagree_tip'))
              resolve()
            })
          })
        },
      },
    ])
  })
}
export const resetNotificationPermissionCheck = async () => {
  return removeData(storageDataPrefix.notificationTipEnable)
}
export const resetIgnoringBatteryOptimizationCheck = async () => {
  return removeData(storageDataPrefix.ignoringBatteryOptimizationTipEnable)
}

export const formatMusicName = (format: string, name: string, singer: string) => {
  return format.replace('歌手', singer).replace('歌名', name)
}

// export const shareMusic = (
//   shareType: LX.ShareType,
//   downloadFileName: LX.AppSetting['download.fileName'],
//   musicInfo: LX.Music.MusicInfo
// ) => {
//   const name = musicInfo.name
//   const singer = musicInfo.singer
//   const detailUrl =
//     musicInfo.source == 'local' ? '' : (musicSdk[musicInfo.source]?.getMusicDetailPageUrl(toOldMusicInfo(musicInfo)) ?? '')
//   const musicTitle = formatMusicName(downloadFileName, name, singer)
//   switch (shareType) {
//     case 'system':
//       void shareText(
//         i18n.t('share_card_title_music', { name }),
//         i18n.t('share_title_music'),
//         `${musicTitle.replace(/\s/g, '')}${detailUrl ? `\n${detailUrl}` : ''}`
//       )
//       break
//     case 'clipboard':
//       clipboardWriteText(`${musicTitle}${detailUrl ? `\n${detailUrl}` : ''}`)
//       showNotify(i18n.t('copy_name_tip'))
//       break
//   }
// }

// export const onDimensionChange = (handler: (info: { window: ScaledSize; screen: ScaledSize }) => void) => {
//   return Dimensions.addEventListener('change', handler)
// }

export const getAppearance = () => {
  return Appearance.getColorScheme() ?? 'light'
}

export const onAppearanceChange = (
  callback: (colorScheme: Parameters<Parameters<(typeof Appearance)['addChangeListener']>[0]>[0]['colorScheme']) => void
) => {
  return Appearance.addChangeListener(({ colorScheme }) => {
    callback(colorScheme)
  })
}

let isSupportedAutoTheme: boolean | null = null
export const getIsSupportedAutoTheme = () => {
  if (isSupportedAutoTheme == null) {
    const osVerNum = parseInt(osVer)
    isSupportedAutoTheme = isAndroid ? osVerNum >= 5 : osVerNum >= 13
  }
  return isSupportedAutoTheme
}

/**
 * 生成节流函数
 * @param fn 回调
 * @param delay 延迟
 * @returns
 */
export function throttleBackgroundTimer<Args extends any[]>(fn: (...args: Args) => void | Promise<void>, delay = 100) {
  let timer: string | null = null
  let _args: Args
  return (...args: Args) => {
    _args = args
    if (timer) return
    timer = setBackgroundTimeout(() => {
      timer = null
      void fn(..._args)
    }, delay)
  }
}

/**
 * 生成防抖函数
 * @param fn 回调
 * @param delay 延迟
 * @returns
 */
export function debounceBackgroundTimer<Args extends any[]>(fn: (...args: Args) => void | Promise<void>, delay = 100) {
  let timer: string | null = null
  let _args: Args
  return (...args: Args) => {
    _args = args
    if (timer) clearBackgroundTimeout(timer)
    timer = setBackgroundTimeout(() => {
      timer = null
      void fn(..._args)
    }, delay)
  }
}

type Mutable<T> = {
  -readonly [P in keyof T]: T[P]
}
export type Styles = Parameters<(typeof StyleSheet)['create']>[0]
type Style = Styles[keyof Styles]
const trasformeProps: Array<keyof Style> = [
  'fontSize',
  'lineHeight',
  // 'margin',
  // 'marginLeft',
  // 'marginRight',
  // 'marginTop',
  // 'marginBottom',
  // 'padding',
  // 'paddingLeft',
  // 'paddingRight',
  // 'paddingTop',
  // 'paddingBottom',
  'left',
  'right',
  'top',
  'bottom',
]
export const trasformeStyle = <T extends Style>(styles: T): T => {
  const newStyle: Mutable<T> = { ...styles }

  for (const [p, v] of Object.entries(newStyle) as Array<[keyof Style, Style[keyof Style]]>) {
    if (typeof v != 'number') continue
    switch (p) {
      case 'height':
      case 'minHeight':
      case 'marginTop':
      case 'marginBottom':
      case 'paddingTop':
      case 'paddingBottom':
      case 'paddingVertical':
        newStyle[p] = scaleSizeH(v)
        break
      case 'width':
      case 'minWidth':
      case 'marginLeft':
      case 'marginRight':
      case 'paddingLeft':
      case 'paddingRight':
      case 'paddingHorizontal':
      case 'gap':
        newStyle[p] = scaleSizeW(v)
        break
      case 'padding':
        newStyle.paddingLeft = scaleSizeW(v)
        newStyle.paddingRight = newStyle.paddingLeft
        newStyle.paddingTop = scaleSizeH(v)
        newStyle.paddingBottom = newStyle.paddingTop
        break
      case 'margin':
        newStyle.marginLeft = scaleSizeW(v)
        newStyle.marginRight = newStyle.marginLeft
        newStyle.marginTop = scaleSizeH(v)
        newStyle.marginBottom = newStyle.marginTop
        break
      default:
        // @ts-expect-error
        if (trasformeProps.includes(p)) newStyle[p] = setSpText(v)
        break
    }
  }
  return newStyle
}

export const createStyle = <T extends Styles>(styles: T): T => {
  const newStyle: Mutable<Styles> = { ...styles }
  for (const [n, s] of Object.entries(newStyle)) {
    newStyle[n] = trasformeStyle(s)
  }
  return StyleSheet.create(newStyle) as T
}

export const isHorizontalMode = (width: number, height: number): boolean => {
  return width / height > 1.2
}

export interface RowInfo {
  rowNum: number | undefined
  rowWidth: `${number}%`
}

export type RowInfoType = 'full' | 'medium'

export const getRowInfo = (type: RowInfoType = 'full'): RowInfo => {
  const win = windowSizeTools.getSize()
  let isMultiRow = isHorizontalMode(win.width, win.height)
  if (type == 'medium' && win.width / win.height < 1.8) isMultiRow = false
  // console.log('getRowInfo')
  return {
    rowNum: isMultiRow ? 2 : undefined,
    rowWidth: isMultiRow ? '50%' : '100%',
  }
}

export const toMD5 = stringMd5

// export const cheatTip = async () => {
//   const isRead = await getData<boolean>(storageDataPrefix.cheatTip)
//   if (isRead) return

//   return tipDialog({
//     title: '谨防被骗提示',
//     message: `1. 本项目无微信公众号之类的所谓「官方账号」，也未在小米、华为、vivo 等应用商店发布应用，商店内的「LX Music」「洛雪音乐」相关的应用全部属于假冒应用，谨防被骗！\n
// 2. 本软件完全无广告且无引流（如需要加群、关注公众号之类才能使用或者升级）的行为，若你使用过程中遇到广告或者引流的信息，则表明你当前运行的软件是第三方修改版。\n
// 3. 目前本项目的原始发布地址只有 GitHub，其他渠道均为第三方转载发布，可信度请自行鉴别。`,
//     btnText: '我知道了 (Close)',
//     bgClose: true,
//   }).then(() => {
//     void setData(storageDataPrefix.cheatTip, true)
//   })
// }

// export const remoteLyricTip = async () => {
//   const isRead = await getData<boolean>(storageDataPrefix.remoteLyricTip)
//   if (isRead) return

//   return tipDialog({
//     title: '有点温馨的提示',
//     message:
//       '若你将本功能用于汽车，请记住这个：\n道路千万条，安全第一条！\n道路千万条，安全第一条！！\n道路千万条，安全第一条！！！',
//     btnText: '我知道了 (Close)',
//     bgClose: true,
//   }).then(() => {
//     void setData(storageDataPrefix.remoteLyricTip, true)
//   })
// }

export const sleep = async (ms: number) => {
  return new Promise<void>((resolve) => {
    setBackgroundTimeout(resolve, ms)
  })
}

const protocolRxp = /^(\w+):\//
export const pathToFileURL = (path: string) => {
  const result = protocolRxp.exec(path)
  if (result) {
    const protocol = result[1]
    if (protocol === 'file') {
      const rest = path.slice(protocol.length + 3)
      return `${protocol}://${rest.split('/').map(encodeURIComponent).join('/')}`
    }
    return path
  }
  return path.split('/').map(encodeURIComponent).join('/')
}

// export const removeDB = async (dataPath: string) => {
//   const dbPath = joinPath(dataPath, DB_NAME)
//   try {
//     await Promise.all([unlink(dbPath), unlink(`${dbPath}-wal`), unlink(`${dbPath}-shm`)])
//   } catch {}
// }

export const getListDataMD5 = (listData: AnyListen.List.ListDataFull) => {
  return toMD5(JSON.stringify(listData))
}

export const getDefaultAutoBackupPath = (appDataPath: string) => {
  return joinPath(appDataPath, 'backup')
}

export const buildUrl = (url: string, proxyServerHost: string) => {
  // console.log('buildUrl', url, enableProxy, proxyServerHost)
  if (url.startsWith(proxyServerHost)) return url
  return buildRealPublicPath(url, proxyServerHost)
}

export const checkPicUrl = async (picUrl: string | null | undefined, proxyServerHost: string) => {
  if (!picUrl) return true
  if (!picUrl.startsWith(proxyServerHost)) picUrl = buildUrl(picUrl, proxyServerHost)

  return verifyResourceBoolean(picUrl)
}

/**
 * 格式化播放数量
 * @param {*} num 数字
 */
export const formatPlayCount = (num: number): string => {
  if (num > 100000000) return `${Math.trunc(num / 10000000) / 10}亿`
  if (num > 10000) return `${Math.trunc(num / 1000) / 10}万`
  return String(num)
}

/**
 * 时间格式化
 */
export const dateFormat2 = (time: number): string => {
  let differ = Math.trunc((Date.now() - time) / 1000)
  if (differ < 60) {
    return i18n.t('date_format_second', { num: differ })
  } else if (differ < 3600) {
    return i18n.t('date_format_minute', { num: Math.trunc(differ / 60) })
  } else if (differ < 86400) {
    return i18n.t('date_format_hour', { num: Math.trunc(differ / 3600) })
  }
  return dateFormat(time)
}

export const parseInterval = (intvStr: string | null) => {
  if (!intvStr) return 0
  // if (musicInfo._interval) return musicInfo._interval
  let intvArr = intvStr.split(':')
  let intv = 0
  let unit = 1
  while (intvArr.length) {
    intv += parseInt(intvArr.pop()!) * unit
    unit *= 60
  }
  if (Number.isNaN(intv)) return 0
  return intv
}

const getDialogExtTypes = (filters?: Record<string, string[]>) => {
  if (!filters) return undefined
  const extTypes = Object.values(filters)
    .flat()
    .map((ext) => ext.trim().toLowerCase())
    .filter(Boolean)
  return extTypes.length ? extTypes : undefined
}
const matchDialogExtTypes = (file: FileType, extTypes: string[]) => {
  if (extTypes.includes('*')) return true
  const fileName = file.name.toLowerCase()
  return extTypes.some((ext) => fileName.endsWith(ext.startsWith('.') ? ext : `.${ext}`))
}
export const showOpenBox: AnyListen.IPC.ClientIPC['showOpenBox'] = async (key, extId, options) => {
  if (options.canSelectFiles === false && options.canSelectFolders) {
    const folder = (await selectManagedFolder()) as FileType | null
    return folder ? [folder.path] : []
  }
  const extTypes = getDialogExtTypes(options.filters)
  const files: FileType[] = await selectFiles({
    extTypes,
    multi: options.canSelectMany,
  })
  if (!files.length) return []
  if (extTypes) {
    const matchedFiles = files.filter((file) => matchDialogExtTypes(file, extTypes))
    if (!matchedFiles.length) {
      const confirm = await showSimpleConfirmModal(i18n.t('extension.file_dialog.ext_mismatch', { exts: extTypes.join(', ') }), {
        title: options.title,
      })
      if (!confirm) throw new Error(CANCELED_ERROR_MSG)
      return showOpenBox(key, extId, options)
    }
    return matchedFiles.map((file) => file.path)
  }
  return files.map((file) => file.path)
}
export const showSaveBox: AnyListen.IPC.ClientIPC['showSaveBox'] = async (_key, _extId, _options) => {
  const folder = (await selectManagedFolder()) as FileType | null
  return folder ? folder.path : ''
}
