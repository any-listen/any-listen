import defaultSetting from './defaultSetting'
import { windowSizeTools } from './windowSizeTools'

export const appState: {
  machineId: string
  dataPath: string
  cmdParams: Record<string, string>
  cacheDataPath: string
  tempDataPath: string
  inited: boolean
  appSetting: AnyListen.AppSettingMobile
  version: AnyListen.CurrentVersionInfo
  shouldUseDarkColors: boolean
  fontSize: number
  appActive: boolean
  bgPic: string | null
  windowSize: {
    width: number
    height: number
  }
} = {
  machineId: '',
  dataPath: '',
  cmdParams: {},
  cacheDataPath: '',
  tempDataPath: '',
  version: {
    version: '',
    commit: '',
    commitDate: 0,
    newVersion: null,
    isUnknown: false,
    isLatest: false,
    reCheck: false,
    status: 'idle',
    ignoreVersion: null,
    progress: null,
  },
  inited: false,
  appSetting: { ...defaultSetting },
  shouldUseDarkColors: false,
  fontSize: 1,
  appActive: true,
  bgPic: null,
  windowSize: windowSizeTools.init(),
}
