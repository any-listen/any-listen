const defaultSetting: AnyListen.AppSettingMobile = {
  version: '1.0.0',

  'common.fontSize': 1,
  'common.langId': null,
  'common.navPosition': 'right',
  'common.playBarTimeStyle': 'full',
  'common.isAgreePact': false,
  'common.allowPreRelease': false,
  'common.showChangeLog': true,
  'common.enableDebug': false,
  'common.useAppFontFamily': true,

  'player.startupAutoPlay': false,
  'player.togglePlayMethod': 'listLoop',
  'player.playQuality': '128k',
  'player.volume': 1,
  'player.isMute': false,
  'player.playbackRate': 1,
  'player.isShowLyricTranslation': false,
  'player.isShowLyricRoma': false,
  'player.isSwapLyricTranslationAndRoma': false,
  'player.isS2t': false,
  'player.isPlayAwlrc': true,
  'player.isSavePlayTime': true,
  'player.waitPlayEndStop': true,
  'player.waitPlayEndStopTime': '',
  'player.autoSkipOnError': true,
  'player.isShowMediaSessionLyric': false,
  'player.ignoreLocalLyrics': false,
  'player.enableAudioOffload': true,
  'player.handleAudioFocus': true,
  'player.cacheSize': 1024,

  'playDetail.isZoomActiveLrc': true,
  'playDetail.vertical.style.align': 'left',
  'playDetail.vertical.style.lrcFontSize': 210,
  'playDetail.horizontal.style.lrcFontSize': 220,
  'playDetail.horizontal.style.align': 'left',
  'playDetail.isDelayScroll': false,
  'playDetail.isDynamicBackground': true,

  'list.addMusicLocationType': 'top',
  'list.drawerSide': 'left',

  'sync.webdav.enable': false,
  'sync.webdav.debugEnable': false,
  'sync.webdav.url': '',
  'sync.webdav.username': '',
  'sync.webdav.password': '',
  'sync.webdav.path': '',
  'sync.webdav.syncEnable.list': true,
  'sync.webdav.syncEnable.dislike': true,

  'backup.backupPath': '',

  'download.savePath': '',
  'download.fileName': '%name% - %singer%',

  'onlineResource.enable': false,
  'onlineResource.tipSearchSource': '',

  // 'theme.id': 'blue_plus',
  'theme.id': 'blue2',
  'theme.lightId': 'blue2',
  'theme.darkId': 'black',
  'theme.fontShadow': false,
  'theme.icon.id': 'blue',

  'extension.onlineExtensionHost': '',
  'extension.ghMirrorHosts': 'https://ghproxy.net\nhttps://gh-proxy.com\nhttps://ghproxy.cn\nhttps://github.moeyy.xyz',
}

// 使用新年皮肤
if (new Date().getMonth() < 2) {
  defaultSetting['theme.id'] = 'happy_new_year'
  defaultSetting['theme.icon.id'] = 'new_year'
}

export default defaultSetting
