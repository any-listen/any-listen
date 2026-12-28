import { DEFAULT_LANG, EXTENSION_ENGINE } from '@any-listen/common/constants'

export const extensionState = {
  version: EXTENSION_ENGINE,
  clientType: 'mobile' as AnyListen.ClientType,
  locale: DEFAULT_LANG as AnyListen.Locale,
  onlineExtensionHost: '',
  gHMirrorHosts: '',
  extensionI18nMessage: {} as Record<string, string>,
  enableDebug: false,
  configFilePath: '',
  extensionDir: '',
  dataDir: '',
  tempDir: '',
  extensions: [] as AnyListen.Extension.Extension[],
  platform: '',
  arch: '',
  resourceList: {
    commands: [],
    resources: {},
    listProvider: [],
  } as AnyListen.Extension.ResourceList,
  extensionSettings: null as AnyListen.Extension.ExtensionSetting[] | null,
  newExtensionVersions: {} as Record<string, string>,
}
