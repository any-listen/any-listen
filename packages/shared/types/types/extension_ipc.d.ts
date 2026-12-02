type WithUndefined<T extends readonly unknown[]> = {
  [K in keyof T]: T[K] | undefined
}

declare namespace AnyListen {
  namespace IPCExtension {
    interface EventExtensionLoadError {
      id: string
      message: string
    }
    interface EventExtensionEnabled {
      id: string
      enabled: boolean
    }
    interface EventExtensionLoaded {
      id: string
      loadTimestamp: number
    }
    interface EventExtensionSettingUpdated {
      id: string
      keys: string[]
      setting: Record<string, unknown>
    }
    type EventVersionInfoUpdated = Record<string, string>
    type EventExtension =
      | IPCAction<'loadListStart'>
      | IPCAction<'loadListEnd'>
      | IPCAction<'starting'>
      | IPCAction<'started'>
      | IPCAction<'crash', string>
      | IPCAction<'error', string>
      | IPCAction<'loading', string>
      | IPCAction<'enabled', EventExtensionEnabled>
      | IPCAction<'loadError', EventExtensionLoadError>
      | IPCAction<'loaded', EventExtensionLoaded>
      | IPCAction<'stoping', string>
      | IPCAction<'stopped', string>
      | IPCAction<'listAdd', Extension.Extension>
      | IPCAction<'listRemove', string>
      | IPCAction<'listUpdate', Extension.Extension>
      | IPCAction<'listSet', Extension.Extension[]>
      | IPCAction<'newVersionInfoUpdated', EventVersionInfoUpdated>
      | IPCAction<'logOutput', Extension.LogInfo>
      | IPCAction<'resourceUpdated', Extension.ResourceList>
      | IPCAction<'extenstionSettingUpdated', EventExtensionSettingUpdated>

    interface CommonParams {
      extensionId: string
      source: string
    }
    interface CommonListParams extends CommonParams {
      page: number
      limit?: number
    }
    interface CommonSearchParams extends CommonListParams {
      keyword: string
    }
    interface TipSearchParams extends CommonParams {
      keyword: string
    }
    interface LyricSearchParams extends CommonParams {
      name: string
      artist?: string
      interval?: number
    }
    interface LyricSearchResult {
      id: string
      name: string
      artist?: string
      interval?: number
      lyric?: Music.LyricInfo
    }
    interface LyricDetailParams extends CommonParams {
      id: string
    }
    interface PicSearchParams extends CommonParams {
      name: string
      artist?: string
    }
    interface MusicSearchParams extends CommonListParams {
      name: string
      artist?: string
      albumName?: string
    }
    interface ListDetailParams extends CommonListParams {
      id: string
    }
    interface SonglistTagResult {
      tags: Resource.TagGroupItem[]
      hotTags: Resource.TagItem[]
    }
    interface SonglistListParams extends CommonListParams {
      sort: string
      tag: string
    }
    interface SonglistDetailResult extends ListCommonResult<Music.MusicInfoOnline> {
      info: Resource.SongListDetailInfo
    }
    interface TopSongsDateParams extends CommonParams {
      id: string
    }
    interface TopSongsDetailParams extends CommonListParams {
      id: string
      date: string
    }
    interface TopSongsDetailResult extends ListCommonResult<Music.MusicInfoOnline> {
      info: Resource.TopSongsDetailInfo
    }
    interface MusicCommentParams extends CommonListParams {
      musicInfo: Music.MusicInfoOnline
      id?: string
      type: 'hot' | 'new' | 'reply'
    }
    interface ListCommonResult<T> {
      list: T[]
      total: number
      page: number
      limit: number
      // source: string
    }
    interface MusicCommonParams extends CommonParams {
      musicInfo: Music.MusicInfoOnline
    }
    interface MusicUrlParams extends MusicCommonParams {
      quality?: string
      type?: Music.FileType
    }
    interface MusicUrlInfo {
      url: string
      quality: string
    }

    type BuildListProviderActionCommonParams<D> = CommonParams & {
      data: D
    }
    type ListProviderActionParams = BuildListProviderActionCommonParams<List.RemoteListInfo>
    interface ListProviderAction {
      createList: (params: ListProviderActionParams) => Promise<void>
      updateList: (params: ListProviderActionParams) => Promise<void>
      deleteList: (params: ListProviderActionParams) => Promise<void>
      sortListMusics: (
        params: BuildListProviderActionCommonParams<{
          list: List.RemoteListInfo
          musics: Music.MusicInfoOnline[]
          type: List.SortFileType
        }>
      ) => Promise<string[]>
      /** 从列表中移除音乐文件 */
      removeListMusics: (
        params: BuildListProviderActionCommonParams<{
          list: List.RemoteListInfo
          musics: Music.MusicInfoOnline[]
        }>
      ) => Promise<void>
      /** 获取列表中的音乐文件 ID */
      getListMusicIds: (params: ListProviderActionParams) => Promise<string[]>
      /** 通过音乐文件 ID 获取音乐信息 */
      getMusicInfoByIds: (
        params: BuildListProviderActionCommonParams<{
          list: List.RemoteListInfo
          ids: string[]
        }>
      ) => Promise<{
        musics: Music.MusicInfoOnline[]
        waitingParseMetadata?: boolean
      }>
      /** 解析音乐信息元数据 */
      parseMusicInfoMetadata: (
        params: BuildListProviderActionCommonParams<Music.MusicInfoOnline>
      ) => Promise<Music.MusicInfoOnline>
    }
    interface ResourceAction {
      tipSearch: (params: TipSearchParams) => Promise<string[]>
      hotSearch: (params: CommonParams) => Promise<string[]>
      musicSearch: (params: MusicSearchParams) => Promise<ListCommonResult<Music.MusicInfoOnline>>
      musicPic: (params: MusicCommonParams) => Promise<string>
      musicUrl: (params: MusicUrlParams) => Promise<MusicUrlInfo>
      musicLyric: (params: MusicCommonParams) => Promise<Music.LyricInfo>
      musicPicSearch: (params: PicSearchParams) => Promise<string[]>
      lyricSearch: (params: LyricSearchParams) => Promise<LyricSearchResult[]>
      lyricDetail: (params: LyricDetailParams) => Promise<Music.LyricInfo>
      songlistSearch: (params: CommonSearchParams) => Promise<ListCommonResult<Resource.SongListItem>>
      songlistSorts: (params: CommonParams) => Promise<Resource.TagItem[]>
      songlistTags: (params: CommonParams) => Promise<SonglistTagResult>
      songlist: (params: SonglistListParams) => Promise<ListCommonResult<Resource.SongListItem>>
      songlistDetail: (params: ListDetailParams) => Promise<SonglistDetailResult>
      topSongs: (params: CommonParams) => Promise<Resource.TopSongsItem[]>
      topSongsDate: (params: TopSongsDateParams) => Promise<Resource.TagItem[]>
      topSongsDetail: (params: TopSongsDetailParams) => Promise<TopSongsDetailResult>
      musicComment: (params: MusicCommentParams) => Promise<ListCommonResult<Resource.MusicCommentItem>>
    }
    // type ResourceAction = IPCActionFunc<'tipSearch', string, string[]>
    // | IPCActionFunc<'hotSearch', string, string[]>
    // | IPCActionFunc<'musicSearch', SearchParams, ListCommonResult<AnyListen.Music.MusicInfoOnline>>
    // | IPCActionFunc<'musicPic', MusicCommonParams, string>
    // | IPCActionFunc<'musicUrl', MusicCommonParams, string>
    // | IPCActionFunc<'lyricSearch', MusicCommonParams, AnyListen.Music.LyricInfo[]>
    // | IPCActionFunc<'lyric', MusicCommonParams, AnyListen.Music.LyricInfo>
    // | IPCActionFunc<'songListSearch', SearchParams, ListCommonResult<AnyListen.Resource.SongListItem>>
    // | IPCActionFunc<'songListSorts', string, AnyListen.Resource.TagItem[]>
    // | IPCActionFunc<'songListTags', string, AnyListen.Resource.TagGroupItem[]>
    // | IPCActionFunc<'songList', SonglistListParams, ListCommonResult<AnyListen.Resource.SongListItem>>
    // | IPCActionFunc<'songListDetail', ListDetailParams, ListCommonResult<AnyListen.Music.MusicInfoOnline>>
    // | IPCActionFunc<'topSongs', string, AnyListen.Resource.TagGroupItem[]>
    // | IPCActionFunc<'topSongsDate', SonglistListParams, ListCommonResult<AnyListen.Music.MusicInfoOnline>>
    // | IPCActionFunc<'topSongsDetail', SonglistListParams, ListCommonResult<AnyListen.Music.MusicInfoOnline>>
    // | IPCActionFunc<'albumSearch', SearchParams, ListCommonResult<AnyListen.Resource.SongListItem>>
    // | IPCActionFunc<'albumSinger', SonglistListParams, ListCommonResult<AnyListen.Resource.SongListItem>>
    // | IPCActionFunc<'albumDetail', ListDetailParams, ListCommonResult<AnyListen.Music.MusicInfoOnline>>

    interface OnlineListFilterOptions {
      page: number
      limit: number
      skipCache?: boolean
    }
    interface RemoteOnlineListItem {
      id: Extension.Manifest['id']
      name: Extension.Manifest['name']
      description: Extension.Manifest['description']
      version: Extension.Manifest['version']
      author: Extension.Manifest['author']
      grant: Extension.Manifest['grant']
      license: Extension.Manifest['license']
      categories: Extension.Manifest['categories']
      tags: Extension.Manifest['tags']
      homepage: Extension.Manifest['homepage']
      publicKey: Extension.Manifest['publicKey']
      official: boolean
      icon: Extension.Manifest['icon']
      target_engine: Extension.Manifest['target_engine']
      sha256: string
      download_url: string
      create_timestamp: number
      update_timestamp: number
    }
    interface RemoteOnlineDetail extends Extension.Manifest {
      sha256: string
      download_url: string
      create_timestamp: number
      update_timestamp: number
      official: boolean
    }

    interface OnlineListItem extends RemoteOnlineListItem {
      installed: boolean
      enabled: boolean
      latest: boolean
      currentVersion: string
    }

    interface OnlineListResult {
      limit: number
      page: number
      total: number
      list: RemoteOnlineListItem[]
    }
    interface OnlineTrustListResult {
      data: {
        time: string
        official: Record<string, string>
      }
    }
    type OnlineTagResult = Array<{ id: string; name: string }>
    type OnlineCategorieResult = Array<{ id: string; name: string }>
    interface LastLog {
      id: string
      name: string
      logs: string
    }
    type ServerActions = WarpPromiseRecord<{
      getExtensionErrorMessage: () => string | null
      getExtensionList: () => Extension.Extension[]
      getOnlineExtensionList: (options: OnlineListFilterOptions) => OnlineListResult
      getOnlineExtensionDetail: (id: string) => RemoteOnlineDetail | null
      getOnlineTags: () => OnlineTagResult
      getOnlineCategories: () => OnlineCategorieResult
      downloadAndParseExtension: (url: string, manifest?: RemoteOnlineListItem | RemoteOnlineDetail) => Extension.Extension
      installExtension: (tempExtension: Extension.Extension) => Extension.Extension
      updateExtension: (tempExtension: Extension.Extension) => Extension.Extension
      startExtension: (id: string) => void
      enableExtension: (id: string) => void
      disableExtension: (id: string) => void
      restartExtension: (id: string) => void
      uninstallExtension: (id: string) => void
      restartExtensionHost: () => void
      getResourceList: () => Extension.ResourceList
      getNewVersionInfo: () => EventVersionInfoUpdated
      getExtensionLastLogs: (id?: string) => LastLog[]
      clearExtensionLogs: (id?: string) => void
      getAllExtensionSettings: () => Promise<Extension.ExtensionSetting[]>
      getExtensionConfigValues: (extId: string, fields: string[]) => Promise<Record<string, unknown>>
      updateExtensionSettings: (extId: string, config: Record<string, any>) => Promise<void>
      listProviderAction: <T extends keyof ListProviderAction>(
        action: T,
        params: Parameters<ListProviderAction[T]>[0]
      ) => Promise<Awaited<ReturnType<ListProviderAction[T]>>>
    }>
    type ServerIPCActions<Socket = undefined> = IPC.WarpIPCHandlerActions<Socket, ServerActions>

    type ClientActions = WarpPromiseRecord<{
      extensionEvent: (action: EventExtension) => void
    }>
    type ClientIPCActions<Socket = undefined> = IPC.WarpIPCHandlerActions<Socket, ClientActions>

    // main process funcs, exposed to extension worker
    interface MainIPCActions {
      onExtensionEvent: (action: EventExtension) => Promise<void>
      // getConnectedClients: () => Promise<string[]>
      // showMessage: (message: string) => Promise<string[]>
      createProxyUrl: (url: string, reqOptions?: unknown, enabledCache?: boolean) => Promise<string>
      checkProxyCache: (url: string) => Promise<boolean>
      writeProxyCache: (fileName: string, data: Uint8Array) => Promise<string>

      getAllUserLists: () => Promise<List.MyAllList>
      getListMusics: (listId: string) => Promise<Music.MusicInfo[]>
      musicListAction: (action: IPCList.ActionList) => Promise<void>
      createExtensionIconPublicPath: (extDir: string, filePath: string) => Promise<string>
      removeExtensionIconPublicPath: (filePath: string) => Promise<void>

      getPlayInfo: () => Promise<IPCPlayer.PlayInfo>
      playListAction: (action: IPCPlayer.PlayListAction) => Promise<void>
      playHistoryListAction: (action: IPCPlayer.PlayHistoryListAction) => Promise<void>
      playerAction: (action: IPCPlayer.ActionPlayer) => Promise<void>

      /** 显示消息弹窗 */
      showMessageBox: (key: string, extensionId: string, options: IPCCommon.MessageDialogOptions) => Promise<number>
      showInputBox: (
        key: string,
        extensionId: string,
        options: Omit<IPCCommon.InputDialogOptions, 'validateInput'>,
        validateInput: IPCCommon.InputDialogOptions['validateInput']
      ) => Promise<string>
      showOpenBox: (key: string, extensionId: string, options: IPCCommon.OpenDialogOptions) => Promise<string[]>
      showSaveBox: (key: string, extensionId: string, options: IPCCommon.SaveDialogOptions) => Promise<string>
      closeMessageBox: (key: string) => Promise<void>
      logger: Logger
    }

    interface RequestOptions {
      method?:
        | 'GET'
        | 'HEAD'
        | 'POST'
        | 'PUT'
        | 'DELETE'
        | 'OPTIONS'
        | 'PATCH'
        | 'PROPFIND'
        | 'COPY'
        | 'MOVE'
        | 'MKCOL'
        | 'PROPPATCH'
        | 'QUOTA'
        | 'LOCK'
        | 'UNLOCK'
      query?: Record<string, string | number | null | undefined | boolean>
      headers?: Record<string, string | string[]>
      timeout?: number
      maxRedirect?: number
      signal?: AbortController['signal']
      json?: Record<string, unknown> | unknown[]
      form?: Record<string, string | number | null | undefined | boolean>
      binary?: Uint8Array
      text?: string
      formdata?: Record<string, string | Uint8Array>
      xml?: string
      needRaw?: boolean
    }
    interface Response<Resp> {
      statusCode?: number
      // statusMessage?: string
      headers: Record<string, string | string[] | undefined>
      raw: Uint8Array
      body: Resp
      history: string[]
    }
    interface RespCallback<Resp> {
      (error: null, response: Response<Resp>): void
      (error: Error, response: null): void
    }

    type IsolateContextMessageEvent = [id: string, message: string]

    // extension worker funcs, exposed to extension vm
    interface PreloadIPCActions {
      showMessageBox: (key: string, options: IPCCommon.MessageDialogOptions) => Promise<number>
      showInputBox: (key: string, options: IPCCommon.InputDialogOptions) => Promise<string>
      showOpenBox: (key: string, options: IPCCommon.OpenDialogOptions) => Promise<string[]>
      showSaveBox: (key: string, options: IPCCommon.SaveDialogOptions) => Promise<string>
      readOpenBoxFile: <T extends 'utf-8' | 'binary' = 'binary'>(
        path: string,
        format?: T
      ) => Promise<T extends 'utf-8' ? string : Uint8Array>
      writeSaveBoxFile: (dir: string, name: string, content: string | Uint8Array) => Promise<string>
      closeMessageBox: (key: string) => void

      request: <Resp = unknown>(
        url: string,
        options?: Omit<RequestOptions, 'signal'> & { requestKey?: string }
      ) => Promise<Response<Resp>>
      cancelRequest: (requestKey: string) => void

      createIsolateContext: () => Promise<string>
      sendMessageToIsolateContext: (contextId: string, message: string) => Promise<void>
      runInIsolateContext: (contextId: string, code: string) => Promise<void>
      runFileInIsolateContext: (contextId: string, filePath: string) => Promise<void>
      destroyIsolateContext: (contextId: string) => Promise<void>

      writeFile: (path: string, content: string | Uint8Array) => Promise<void>
      readFile: <T extends 'utf-8' | 'binary' = 'utf-8'>(
        path: string,
        encoding?: T
      ) => Promise<T extends 'utf-8' ? string : Uint8Array>
      removeFile: (path: string) => Promise<void>
      fileExists: (path: string) => Promise<boolean>
      listFiles: (path?: string) => Promise<string[]>
      statFile: (path: string) => Promise<{ isFile: boolean; size: number; createTime: number; updateTime: number }>

      getConfigs: <T extends unknown[] = []>(keys: string[]) => Promise<WithUndefined<T>>
      setConfigs: (datas: Record<string, unknown>) => Promise<void>
      // getConnectedClients: () => Promise<string[]>

      getPlayInfo: () => Promise<IPCPlayer.PlayInfo>
      playListAction: (action: IPCPlayer.PlayListAction) => Promise<void>
      playerAction: (action: IPCPlayer.ActionPlayer) => Promise<void>
      playHistoryListAction: (action: IPCPlayer.PlayHistoryListAction) => Promise<void>

      getAllUserLists: () => Promise<List.MyAllList>
      getListMusics: (listId: string) => Promise<Music.MusicInfo[]>
      listAction: (action: IPCList.ActionList) => Promise<void>

      createProxyUrl: (url: string, options?: RequestOptions, enabledCache?: boolean) => Promise<string>
      writeProxyCache: (fileName: string, data: Uint8Array) => Promise<string>

      executeCommand: (commandName: string, args: any[]) => Promise<unknown>
      getCommands: (filterInternal?: boolean) => Promise<string[]>

      deflate: <T extends 'base64' | 'binary' = 'binary'>(
        data: Uint8Array | string,
        encoding?: T,
        options?: { finishFlush?: 'Z_FINISH' | 'Z_SYNC_FLUSH' }
      ) => Promise<T extends 'base64' ? string : Uint8Array>
      inflate: <T extends 'utf-8' | 'binary' = 'binary'>(
        data: Uint8Array | string,
        encoding?: T,
        options?: { finishFlush?: 'Z_FINISH' | 'Z_SYNC_FLUSH' }
      ) => Promise<T extends 'utf-8' ? string : Uint8Array>
      gzip: <T extends 'base64' | 'binary' = 'binary'>(
        data: Uint8Array | string,
        encoding?: T,
        options?: { finishFlush?: 'Z_FINISH' | 'Z_SYNC_FLUSH' }
      ) => Promise<T extends 'base64' ? string : Uint8Array>
      gunzip: <T extends 'utf-8' | 'binary' = 'binary'>(
        data: Uint8Array | string,
        encoding?: T,
        options?: { finishFlush?: 'Z_FINISH' | 'Z_SYNC_FLUSH' }
      ) => Promise<T extends 'utf-8' ? string : Uint8Array>
      aesEncrypt: (
        mode: ExtensionVM.AES_MODE,
        data: Uint8Array | string,
        key: Uint8Array | string,
        iv: Uint8Array | string
      ) => Promise<string>
      aesDecrypt: <T extends ExtensionVM.EncryptEncoding = 'binary'>(
        mode: ExtensionVM.AES_MODE,
        data: Uint8Array | string,
        key: Uint8Array | string,
        iv: Uint8Array | string,
        encoding?: T
      ) => Promise<T extends 'binary' ? Uint8Array : string>
      rsaEncrypt: (mode: ExtensionVM.RSA_PADDING, data: Uint8Array, key: Uint8Array) => Promise<string>
      rsaDecrypt: <T extends ExtensionVM.EncryptEncoding = 'binary'>(
        mode: ExtensionVM.RSA_PADDING,
        data: Uint8Array,
        key: Uint8Array,
        encoding?: T
      ) => Promise<T extends 'binary' ? Uint8Array : string>
      md5: (text: string | Uint8Array) => Promise<string>
      sha1: (text: string | Uint8Array) => Promise<string>
      sha256: (text: string | Uint8Array) => Promise<string>
      sha512: (text: string | Uint8Array) => Promise<string>
      randomBytes: (size: number) => Promise<Uint8Array>
      dataConverterBinary: <R extends ExtensionVM.ConverterBinaryFormatTo = 'utf-8'>(
        input: Uint8Array,
        toEncoding: R
      ) => Promise<R extends 'binary' ? Uint8Array : string>
      dataConverterString: <R extends ExtensionVM.ConverterFormatTo = 'binary'>(
        input: string,
        fromEncoding: ExtensionVM.ConverterFormatFrom,
        toEncoding: R
      ) => Promise<R extends 'binary' ? Uint8Array : string>
      iconvDecode: (data: Uint8Array | Uint16Array, encoding: string) => Promise<string>
      iconvEncode: (data: string, encoding: string) => Promise<Uint8Array>

      logcat: (info: Extension.LogInfo) => void
    }

    // extension vm funcs, exposed to extension worker
    interface ExtensionIPCActions {
      updateLocale: (locale: Locale) => void
      updateI18nMessage: (message: Record<string, string>) => void
      musicListAction: (action: IPCList.ActionList) => void

      isolateContextMessage: (contextId: string, message: string) => void

      playerEvent: (event: IPCPlayer.PlayerEvent) => void
      playListAction: (action: IPCPlayer.PlayListAction) => void
      playHistoryListAction: (action: IPCPlayer.PlayHistoryListAction) => void
      configurationChanged: (keys: string[], config: Record<string, any>) => void
      // clientConnectAction: (id: string, isConnected: boolean) => void
      resourceAction: <T extends keyof ResourceAction>(
        action: T,
        params: Parameters<ResourceAction[T]>[0]
      ) => Promise<Awaited<ReturnType<ResourceAction[T]>>>
      listProviderAction: <T extends keyof ListProviderAction>(
        action: T,
        params: Parameters<ListProviderAction[T]>[0]
      ) => Promise<Awaited<ReturnType<ListProviderAction[T]>>>

      executeCommand: (commandName: string, args: any[]) => Promise<unknown>
    }
  }
}
