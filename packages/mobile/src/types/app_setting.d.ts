import type { Langs } from '@any-listen/i18n'

declare global {
  namespace AnyListen {
    interface AppSettingMobile {
      version: string

      /**
       * 字体大小
       */
      'common.fontSize': number

      /**
       * 语言id
       */
      'common.langId': Langs | null

      /**
       * 头部导航位置
       */
      'common.navPosition': 'left' | 'right'

      /**
       * 播放栏时间样式
       */
      'common.playBarTimeStyle': 'hidden' | 'countdown' | 'full'

      /**
       * 是否同意软件协议
       */
      'common.isAgreePact': boolean

      /**
       * 是否启用预发布版本
       * @description 预发布版本是指在正式发布之前的版本，可能包含一些新功能或修复，但也可能不稳定
       */
      'common.allowPreRelease': boolean

      /**
       * 更新版本后是否显示变更日志
       */
      'common.showChangeLog': boolean

      /**
       * 是否启用调试日志
       */
      'common.enableDebug': boolean

      /**
       * 是否使用应用自带的字体
       */
      'common.useAppFontFamily': boolean

      /**
       * 启动时自动播放歌曲
       */
      'player.startupAutoPlay': boolean

      /**
       * 切歌模式
       */
      'player.togglePlayMethod': 'listLoop' | 'random' | 'list' | 'singleLoop' | 'none'

      /**
       * 优先播放的音质
       */
      'player.playQuality': '128k' | '320k' | 'flac' | 'flac24bit'

      /**
       * 音量大小
       */
      'player.volume': number

      /**
       * 是否静音
       */
      'player.isMute': boolean

      /**
       * 播放速率
       */
      'player.playbackRate': number

      /**
       * 是否显示歌词翻译
       */
      'player.isShowLyricTranslation': boolean

      /**
       * 是否显示歌词罗马音
       */
      'player.isShowLyricRoma': boolean

      /**
       * 是否调换翻译歌词与罗马音歌词位置
       */
      'player.isSwapLyricTranslationAndRoma': boolean

      /**
       * 是否将歌词从简体转换为繁体
       */
      'player.isS2t': boolean

      /**
       * 是否播放卡拉OK歌词
       */
      'player.isPlayAwlrc': boolean

      /**
       * 启动软件时是否恢复上次播放进度
       */
      'player.isSavePlayTime': boolean

      /**
       * 定时暂停播放-是否等待歌曲播放完毕再暂停
       */
      'player.waitPlayEndStop': boolean

      /**
       * 定时暂停播放-倒计时时间
       */
      'player.waitPlayEndStopTime': string

      /**
       * 是否启用音频加载失败时自动切歌
       */
      'player.autoSkipOnError': boolean

      /**
       * 是否将歌词显示在媒体控制界面
       */
      'player.isShowMediaSessionLyric': boolean

      /**
       * 忽略本地歌曲的歌词（同名LRC及歌曲内嵌的歌词）
       */
      'player.ignoreLocalLyrics': boolean

      /**
       * 其他应用播放声音时是否自动暂停
       */
      'player.handleAudioFocus': boolean

      /**
       * 是否启用音频卸载功能（这可以节省耗电量，没有播放异常问题不建议关闭）
       */
      'player.enableAudioOffload': boolean

      /**
       * 缓存大小设置 unit MiB
       */
      'player.cacheSize': number

      /**
       * 播放详情页-是否缩放当前播放的歌词行
       */
      'playDetail.isZoomActiveLrc': boolean

      /**
       * 播放详情页-竖屏歌词对齐方式
       */
      'playDetail.vertical.style.align': 'center' | 'left' | 'right'

      /**
       * 播放详情页-竖屏歌词字体大小
       */
      'playDetail.vertical.style.lrcFontSize': number

      /**
       * 播放详情页-横屏歌词对齐方式
       */
      'playDetail.horizontal.style.align': 'center' | 'left' | 'right'

      /**
       * 播放详情页-横屏歌词字体大小
       */
      'playDetail.horizontal.style.lrcFontSize': number

      /**
       * 播放详情页-是否延迟桌面歌词滚动
       */
      'playDetail.isDelayScroll': boolean

      /**
       * 播放详情页-是否使用动态背景
       */
      'playDetail.isDynamicBackground': boolean

      /**
       * 添加歌曲到我的列表时的方式
       */
      'list.addMusicLocationType': AddMusicLocationType

      /**
       * 列表抽屉方向
       */
      'list.drawerSide': 'left' | 'right'

      /**
       * 下载路径
       */
      'download.savePath': string

      /**
       * 文件命名方式
       */
      'download.fileName': '%name% - %singer%' | '%singer% - %name%' | '%name%'

      /**
       * 是否启用在线资源板块
       */
      'onlineResource.enable': boolean

      /**
       * 搜索提示词列表来源
       */
      'onlineResource.tipSearchSource': string

      /**
       * 是否启用 WebDAV 同步
       */
      'sync.webdav.enable': boolean

      /**
       * 是否启用 WebDAV 同步调试日志
       */
      'sync.webdav.debugEnable': boolean

      /**
       * WebDAV 服务器地址
       */
      'sync.webdav.url': string

      /**
       * WebDAV 用户名
       */
      'sync.webdav.username': string

      /**
       * WebDAV 密码
       */
      'sync.webdav.password': string

      /**
       * WebDAV 路径
       */
      'sync.webdav.path': string

      /**
       * WebDAV 同步列表是否启用
       */
      'sync.webdav.syncEnable.list': boolean

      /**
       * WebDAV 同步不喜欢列表是否启用
       */
      'sync.webdav.syncEnable.dislike': boolean

      /** 备份路径 */
      'backup.backupPath': string

      /**
       * 主题id
       */
      'theme.id': string

      /**
       * 主题id（亮色）
       */
      'theme.lightId': string

      /**
       * 主题id（暗色）
       */
      'theme.darkId': string

      /**
       * 是否启用字体阴影
       */
      'theme.fontShadow': boolean

      /**
       * 应用图标 id
       */
      'theme.icon.id': 'default' | 'dark' | 'blue' | 'new_year'

      /**
       * 扩展仓库地址
       */
      'extension.onlineExtensionHost': string

      /**
       * github 镜像站点地址列表
       */
      'extension.ghMirrorHosts': string
    }
  }
}
