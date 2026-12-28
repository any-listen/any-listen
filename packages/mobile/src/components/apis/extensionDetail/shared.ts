export type ExtensionDetailData = AnyListen.Extension.Extension | AnyListen.IPCExtension.RemoteOnlineDetail

export type ExtensionDetailSource = AnyListen.Extension.Extension | AnyListen.IPCExtension.OnlineListItem

export type DetailTabId = 'readme' | 'contributes'

export interface DetailTabItem {
  id: DetailTabId
  label: string
}

export interface ExtensionLoadStats {
  loading: boolean
  error: boolean
  errorMessage: string
}

export const isLocalExtension = (ext: ExtensionDetailSource): ext is AnyListen.Extension.Extension => 'internal' in ext

export const createOnlineDetailPlaceholder = (
  ext: AnyListen.IPCExtension.OnlineListItem
): AnyListen.IPCExtension.RemoteOnlineDetail => ({
  ...ext,
  grant: ext.grant ?? [],
  contributes: {},
  main: '',
})
