# any-listen-web-server change log

All notable changes to this project will be documented in this file.

Project versioning adheres to [Semantic Versioning](http://semver.org/).
Commit convention is based on [Conventional Commits](http://conventionalcommits.org).
Change log format is based on [Keep a Changelog](http://keepachangelog.com/).

## [0.13.0](https://github.com/any-listen/any-listen-web-server/compare/v0.12.1...v0.13.0) - 2027-01-01

<!--- @lang: en-us -->

Any Listen Mobile (Android) has been released. Most features from the PC version are now supported, and missing features will continue to be added. Download and try it: [https://github.com/any-listen/any-listen-mobile/releases](https://github.com/any-listen/any-listen-mobile/releases).

### Added

- Added an official maintenance badge to the extension interface ([#358](https://github.com/any-listen/any-listen/issues/358)).
- Added Vietnamese translation ([#595](https://github.com/any-listen/any-listen/issues/595), @khac88).

### Improved

- Improved the song matching mechanism.
- Improved the remote song tag parsing mechanism for a higher parsing success rate ([#608](https://github.com/any-listen/any-listen/issues/608), @Borewit).
- Error messages for failed lyric retrieval are no longer shown in the playback bar ([#613](https://github.com/any-listen/any-listen/issues/613)).

### Fixed

- Fixed an issue where the artist name was empty when parsing local files ([#569](https://github.com/any-listen/any-listen/issues/569)).
- Fixed an issue where the rule was not escaped when adding a song to the disliked list ([#563](https://github.com/any-listen/any-listen/issues/563)).
- Fixed an issue where the command list in the search box dropdown was not updated when switching languages ([#575](https://github.com/any-listen/any-listen/issues/575)).
- Fixed an issue where the song information update time was not updated, which affects data merging in the data sync feature.
- Fixed an issue where removing the currently playing song from the playlist did not automatically skip to the next song in non-shuffle playback mode.

### Extension System

- Updated the extension API parameters.

---

<!--- @lang: zh-cn -->

Any Listen 移动版（Android）已经发布，目前已支持 PC 端大部分功能，缺失功能会继续补齐，可以去下载体验：[https://github.com/any-listen/any-listen-mobile/releases](https://github.com/any-listen/any-listen-mobile/releases)。

### 新增

- 在扩展界面添加官方维护徽章标识（[#358](https://github.com/any-listen/any-listen/issues/358)）。
- 新增越南语翻译（[#595](https://github.com/any-listen/any-listen/issues/595), @khac88）。

### 优化

- 优化歌曲匹配机制。
- 优化远程歌曲标签解析机制，提高解析成功率（[#608](https://github.com/any-listen/any-listen/issues/608)，@Borewit）。
- 歌词获取失败的错误消息不再显示到播放栏（[#613](https://github.com/any-listen/any-listen/issues/613)）。

### 修复

- 修复解析本地文件时歌手名称为空的问题（[#569](https://github.com/any-listen/any-listen/issues/569)）。
- 修复添加不喜欢的歌曲时规则未转义的问题（[#563](https://github.com/any-listen/any-listen/issues/563)）。
- 修复切换语言时，搜索框下拉命令列表未同步更新的问题（[#575](https://github.com/any-listen/any-listen/issues/575)）。
- 修复歌曲信息更新时间未被更新的问题（这影响数据同步功能的数据合并）。
- 修复非随机播放模式下移除播放列表内正在播放的歌曲时未自动切歌的问题。

### 扩展系统

- 更新扩展 API 参数。

## [0.12.1](https://github.com/any-listen/any-listen-web-server/compare/v0.12.0...v0.12.1) - 2026-11-28

<!--- @lang: en-us -->

### Improved

- The app now automatically selects the last-selected playlist on startup ([#401](https://github.com/any-listen/any-listen/issues/401)).
- Improved the click interaction for items in the dropdown under the top search box ([#415](https://github.com/any-listen/any-listen/issues/415)).

### Fixed

- Fixed an issue where using the keyboard shortcut to open Search unexpectedly activated list multi-selection mode.
- Fixed an issue with checking the availability of local playlist paths.
- Fixed an issue where the song count shown in playlist lists could differ from the actual count.
- Fixed an issue where deleting the currently selected playlist could cause the UI to freeze ([#417](https://github.com/any-listen/any-listen/issues/417)).
- Fixed an issue where songs could not be read when local file names contained `?` ([#420](https://github.com/any-listen/any-listen/issues/420)).
- Fixed an issue where frontend assets might not be updated on the first visit after an update.
- Fixed an issue where some lyric timestamp tags were parsed incorrectly.
- Fixed numerous bugs. Thanks to [@xinghui79](https://github.com/xinghui79) for the contribution.

---

<!--- @lang: zh-cn -->

### 优化

- 程序启动时自动选中上次选中的歌单（[#401](https://github.com/any-listen/any-listen/issues/401)）。
- 优化顶部搜索框下拉列表项的点击交互体验（[#415](https://github.com/any-listen/any-listen/issues/415)）。

### 修复

- 修复使用快捷键打开搜索时意外进入列表多选模式的问题。
- 修复本地列表路径可用性检查异常的问题。
- 修复歌单列表中显示的歌曲数量可能与实际数量不一致的问题。
- 修复删除当前选中的列表时可能导致 UI 卡死的问题（[#417](https://github.com/any-listen/any-listen/issues/417)）。
- 修复本地文件名包含 `?` 时歌曲无法读取的问题（[#420](https://github.com/any-listen/any-listen/issues/420)）。
- 修复更新后首次访问时前端资源可能未更新的问题。
- 修复某些歌词时间标签解析错误的问题。
- 修复大量 bug，感谢 [@xinghui79](https://github.com/xinghui79) 提供的 PR。

## [0.12.0](https://github.com/any-listen/any-listen-web-server/compare/v0.11.0...v0.12.0) - 2026-10-25

<!--- @lang: en-us -->

### Added

- Added a **Save as Regular Playlist** button to song lists in the Online Resources section. Selecting it creates a regular playlist and adds the songs to it.
- Added an **Automatic Sync** option to online list settings. Disabled by default.
- Added **Play** and **Remove** buttons for songs in playlists ([#385](https://github.com/any-listen/any-listen/issues/385)).

### Improved

- Improved the **Add Songs** dialog with a horizontal layout and more playlist information.
- Improved the lyric scaling animations on the Now Playing page.

### Fixed

- Fixed an issue where scrolling the mouse wheel over a number input changed both the input value and the page scroll position ([#298](https://github.com/any-listen/any-listen/issues/298)).
- Fixed a conflict between local keyboard shortcuts and text input in input fields ([#388](https://github.com/any-listen/any-listen/issues/388)).
- Fixed an issue where playback position was calculated incorrectly when adding songs to Play Next ([#389](https://github.com/any-listen/any-listen/issues/389)).
- Fixed inaccurate lyric progress positioning at certain font sizes ([#391](https://github.com/any-listen/any-listen/issues/391)).

### Changed

- Clicking **Play all** now automatically switches the play mode to **List loop** ([#379](https://github.com/any-listen/any-listen/issues/379)).
- Updated the default settings for the Now Playing page: set the **Lyrics Font Size** to 80, and disable **Bold Lyrics** and **Delayed Scrolling**.
- Online lists no longer sync remote lists automatically by default, including previously created lists. To enable automatic syncing for a list, turn it on in that list's settings.

---

<!--- @lang: zh-cn -->

### 新增

- 在线资源板块的歌曲列表中新增 **「收藏为普通列表」** 按钮，点击后会创建一个普通列表，并将当前列表中的歌曲添加到该列表。
- 在线列表设置新增 **「自动同步」** 选项，默认关闭。
- 播放列表新增歌曲 **「播放」** 和 **「移除」** 按钮（[#385](https://github.com/any-listen/any-listen/issues/385)）。

### 优化

- 优化 **「添加歌曲」** 弹窗，采用横向布局并展示更多歌单信息。
- 优化播放详情页歌词缩放动画效果。

### 修复

- 修复在数字输入框上滚动鼠标滚轮时，输入框数值和页面滚动位置同时改变的问题（[#298](https://github.com/any-listen/any-listen/issues/298)）。
- 修复本地快捷键与输入框输入冲突的问题（[#388](https://github.com/any-listen/any-listen/issues/388)）。
- 修复添加歌曲到稍后播放时播放位置计算异常的问题（[#389](https://github.com/any-listen/any-listen/issues/389)）。
- 修复特定字体大小设置下歌词定位进度不准确的问题（[#391](https://github.com/any-listen/any-listen/issues/391)）。

### 变更

- 点击 **「播放全部」** 时会自动将播放模式切换为 **「列表循环」**（[#379](https://github.com/any-listen/any-listen/issues/379)）。
- 调整播放详情页默认设置：将 **「歌词字体大小」** 设为 80，关闭 **「加粗歌词」** 和 **「延迟滚动」**。
- 新创建的在线列表和已有在线列表默认不再自动同步远程列表。如需自动同步某个列表，可在该列表的设置中启用。

## [0.11.0](https://github.com/any-listen/any-listen-web-server/compare/v0.10.0...v0.11.0) - 2026-10-01

<!--- @lang: en-us -->

### Added

- Added a **Show Current Song Playback Progress in Taskbar** option under _Settings > Playback Settings_ ([#279](https://github.com/any-listen/any-listen/issues/279)).
- Added a **Song Source Switching** feature, available from the right-click menu for songs in the song list.
- Added the built-in **Inter Variable** font as the preferred default font ([#278](https://github.com/any-listen/any-listen/issues/278)).
- Added **Song Position Adjustment**, available from the song list context menu ([#302](https://github.com/any-listen/any-listen/issues/302)).
- Added a **Convert Chinese Lyrics to Traditional Chinese** option for playback and downloaded Chinese lyrics, located under _Settings > Playback Settings_ ([#333](https://github.com/any-listen/any-listen/issues/333)).
- Added **Keyboard Shortcut Settings** under _Settings > Keyboard Shortcut Settings_.

### Improved

- Improved remote song data parsing logic to increase song tag parsing speed and success rate.

### Fixed

- Fixed an issue where the file save dialog API could not select folders ([#285](https://github.com/any-listen/any-listen/issues/285)).
- Fixed lyrics display issue when switching songs ([#284](https://github.com/any-listen/any-listen/issues/284)).
- Fixed an issue where some lyrics did not wrap properly.
- Fixed an issue with `setTimeout`-related APIs in the extension-isolated API environment ([#301](https://github.com/any-listen/any-listen/issues/301)).
- Fixed an issue where data could not be read from some WebDAV servers ([#359](https://github.com/any-listen/any-listen/issues/359)).
- Fixed an issue where some lyrics could overflow the interface ([#366](https://github.com/any-listen/any-listen/issues/366)).

### Extension System

- Updated the extension engine version to **1.4.0**.
- Added a **readme** field for extension plugins; when provided, its content is rendered as Markdown and displayed on the extension details page.
- Added **gzip** and **gunzip** APIs in the **zlib** module.

---

<!--- @lang: zh-cn -->

### 新增

- 新增 **「在任务栏上显示当前歌曲播放进度」** 选项，位于 _设置 > 播放设置_（[#279](https://github.com/any-listen/any-listen/issues/279)）。
- 新增 **「歌曲换源」** 功能，可在歌曲列表中通过歌曲右键菜单使用。
- 新增内置 **「Inter Variable」** 字体作为首选默认字体（[#278](https://github.com/any-listen/any-listen/issues/278)）。
- 新增 **「歌曲位置调整」** 功能，可在歌曲列表右键菜单中使用（[#302](https://github.com/any-listen/any-listen/issues/302)）。
- 新增 **「将播放与下载的中文歌词转换为繁体」** 选项，位于 _设置 > 播放设置_（[#333](https://github.com/any-listen/any-listen/issues/333)）。
- 新增 **「快捷键设置」**，位于 _设置 > 快捷键设置_。

### 优化

- 优化远程歌曲数据解析逻辑，提高歌曲标签解析速度与成功率。

### 修复

- 修复文件保存弹窗 API 无法选择文件夹的问题（[#285](https://github.com/any-listen/any-listen/issues/285)）。
- 修复切换歌曲时的歌词显示问题（[#284](https://github.com/any-listen/any-listen/issues/284)）。
- 修复某些歌词不换行的问题。
- 修复扩展隔离 API 环境的 `setTimeout` 相关 API 异常问题（[#301](https://github.com/any-listen/any-listen/issues/301)）。
- 修复无法读取某些 WebDAV 服务端数据的问题（[#359](https://github.com/any-listen/any-listen/issues/359)）。
- 修复某些歌词显示溢出界面的问题（[#366](https://github.com/any-listen/any-listen/issues/366)）。

### 扩展系统

- 扩展引擎版本更新至 **「1.4.0」**。
- 新增扩展插件 **「readme」** 字段；填写后，其内容将以 Markdown 语法渲染并显示在扩展详情页。
- 在 **「zlib」** 模块中新增 **「gzip」** 与 **「gunzip」** API。

## [0.10.0](https://github.com/any-listen/any-listen-web-server/compare/v0.9.1...v0.10.0) - 2026-08-15

<!--- @lang: en-us -->

### Added

- Added a **Track Number** sorting option for song lists ([#152](https://github.com/any-listen/any-listen/issues/152)).
- Added a **Data Sync** feature with support for syncing data to WebDAV, available under _Settings > Data Sync_.
- Added a **Backup & Restore** feature with support for exporting or importing list data locally, and exporting to `txt` and `csv` formats, available under _Settings > Backup & Restore_.
- Added support for local **strm** files. Currently, only song links over HTTP are supported ([#227](https://github.com/any-listen/any-listen/issues/227)).
- Added a **Record debug logs** option for WebDAV data synchronization.
- Added logging output views for the app and extension service.
- Added an **Enable Debug Logging** toggle under _Settings > Other Settings_. Disabled by default.
- Added an **Ignore Permission Errors** option in **Local List Settings**. If some songs cannot be scanned but can still be added to and played from regular lists, you can enable this option ([#265](https://github.com/any-listen/any-listen/issues/265)).

### Improved

- Improved song cover loading logic and fixed an issue where cover images were not displayed in some cases ([#225](https://github.com/any-listen/any-listen/issues/225)).
- Added initial support for scheduled auto-sync for **Remote Lists** and **Online Lists**. It is currently fixed to run once daily at 11:00 AM ([#264](https://github.com/any-listen/any-listen/issues/264)).
- Improved the automatic source-switching matching logic.

### Fixed

- Fixed an issue where moving songs could result in an incorrect saved order in some cases.
- Fixed an issue with lyric timestamp tag parsing.
- Fixed an issue where the **Lyric Offset** feature was not functioning correctly.
- Fixed an issue where the playback speed feature was not functioning correctly.
- Fixed a playlist synchronization issue when playing online lists ([#225](https://github.com/any-listen/any-listen/issues/225)).
- Fixed an issue where the underline in input fields could disappear with certain fonts ([#258](https://github.com/any-listen/any-listen/issues/258)).
- Fixed an issue where the proxy service threw errors when proxying certain resources ([#263](https://github.com/any-listen/any-listen/issues/263)).
- Fixed an issue where local song metadata updates could conflict.

---

<!--- @lang: zh-cn -->

### 新增

- 新增歌曲列表排序方式 **「按曲目编号」** 选项（[#152](https://github.com/any-listen/any-listen/issues/152)）。
- 新增 **「数据同步」** 功能，支持将数据同步到 WebDAV，可在 _设置 > 数据同步_ 中使用。
- 新增 **「备份与恢复」** 功能，支持将列表数据导出到或导入本地，并支持导出为 `txt`、`csv` 格式，可在 _设置 > 备份与恢复_ 中使用。
- 新增本地 **「strm」** 类型文件支持，当前仅支持 HTTP 协议的歌曲链接（[#227](https://github.com/any-listen/any-listen/issues/227)）。
- 新增 WebDAV 数据同步的 **「记录调试日志」** 选项。
- 新增 APP、扩展服务 等日志输出界面。
- 新增 **「启用调试日志」** 开关，位于 _设置 > 其他设置_，默认关闭。
- 在本地列表设置中新增 **「忽略权限错误」** 选项，当遇到歌曲无法被扫描到但普通列表仍可添加并播放时，可以启用该设置（[#265](https://github.com/any-listen/any-listen/issues/265)）。

### 优化

- 优化歌曲封面加载逻辑，修复某些情况下封面不显示的问题（[#225](https://github.com/any-listen/any-listen/issues/225)）。
- 初步新增 **「远程列表」** 与 **「在线列表」** 的定时自动同步功能，当前固定为每天上午 11 点同步一次（[#264](https://github.com/any-listen/any-listen/issues/264)）。
- 优化自动换源匹配机制。

### 修复

- 修复在某些情况下移动歌曲时可能导致保存的顺序不对的问题。
- 修复歌词时间标签解析问题。
- 修复歌词偏移功能异常的问题。
- 修复播放速率功能异常的问题。
- 修复播放在线列表时的播放列表同步问题（[#225](https://github.com/any-listen/any-listen/issues/225)）。
- 修复输入框在某些字体下下划线不显示的问题（[#258](https://github.com/any-listen/any-listen/issues/258)）。
- 修复代理服务在代理某些资源时报错的问题（[#263](https://github.com/any-listen/any-listen/issues/263)）。
- 修复本地歌曲信息更新时的冲突问题。

## [0.9.1](https://github.com/any-listen/any-listen-web-server/compare/v0.9.0...v0.9.1) - 2026-06-28

<!--- @lang: en-us -->

### Improved

- Updated the **Desktop Lyrics** button icon.
- Adjusted the position of the **Desktop Lyrics** button in the playback bar.
- Improved the resource proxy service logic ([#236](https://github.com/any-listen/any-listen/issues/236)).

### Fixed

- Fixed an issue where **WebDAV** file reads could fail in some cases due to inconsistent URL encoding ([#235](https://github.com/any-listen/any-listen/issues/235)).

---

<!--- @lang: zh-cn -->

### 优化

- 更新 **「桌面歌词」** 按钮图标。
- 调整播放栏 **「桌面歌词」** 按钮位置。
- 优化资源代理服务逻辑（[#236](https://github.com/any-listen/any-listen/issues/236)）。

### 修复

- 修复 **「WebDAV」** 在某些情况下因 URL 编码不一致导致文件读取失败的问题（[#235](https://github.com/any-listen/any-listen/issues/235)）。

## [0.9.0](https://github.com/any-listen/any-listen-web-server/compare/v0.8.0...v0.9.0) - 2026-06-21

<!--- @lang: en-us -->

### Added

- Added an **Online Resources** section under _Settings > Online Resources_. Disabled by default.
- Added an **Ignore Local Duplicate and Embedded Lyrics** option under _Settings > Playback Settings_. When enabled, the app ignores same-name local LRC files and embedded lyrics in local tracks, then attempts to fetch lyrics from other sources.
- Added an **Audio Output Device** setting under _Settings > Playback Settings_ ([#161](https://github.com/any-listen/any-listen/issues/161)).
- Added a **Disable Song Switching** option to the song switching mode ([#161](https://github.com/any-listen/any-listen/issues/161)).
- Added a **Preferred Playback Quality** option under _Settings > Playback Settings_, defaulting to **128k**.
- Added an **Extension Detail** page; clicking an extension item in the extension list now displays its full details.
- Added a **Lyrics Context Menu** on the Now Playing page to adjust lyrics size and lyrics offset.
- Added a **Song Comments Display** feature, available from the song list context menu and the playback bar.
- Added a **Song Insert Position in List** option under _Settings > List Settings_. The default position is **Top**.
- Added a **Show List Action Buttons** setting. Enabled by default.
- Added a **Proxy All Browser External Resources** setting. Enabled by default. When enabled, all external resources accessed by the browser are proxied through the server to prevent Referer leakage ([#226](https://github.com/any-listen/any-listen/issues/226)).
- Added a **Favorite** button to the playback bar for toggling the favorite status of the current track.
- Added song index numbers and **Play** / **Favorite** action buttons to song list items.

### Improved

- Improved cover loading in the song list to display previously loaded covers faster ([#156](https://github.com/any-listen/any-listen/issues/156)).
- No longer treat `_` as a separator for multiple artist names ([#191](https://github.com/any-listen/any-listen/issues/191)).
- Improved the implementation of context menu separators ([#198](https://github.com/any-listen/any-listen/issues/198)).
- Improved custom scrollbar rendering consistency across platforms.
- Allowed the window to be dragged via the popup header.
- Added a confirmation step before removing items from **My List** ([#234](https://github.com/any-listen/any-listen/issues/234)).

### Fixed

- Fixed an issue where the currently playing **Play Later** track was unexpectedly removed from the playlist when the player was reloaded.
- Fixed an issue where **Window Size Settings** could still be updated while in full-screen mode.
- Fixed an issue where changes to **Font Settings** did not take effect in full-screen mode ([#189](https://github.com/any-listen/any-listen/issues/189)).
- Fixed an issue where proxy service validation failed for URLs with query parameters.
- Fixed an issue where extension translations were displayed incorrectly.
- Fixed an issue where local song covers were not re-read from local storage with priority after clearing the cache.
- Fixed an issue where the first item could be missing when reading data from certain WebDAV services ([#180](https://github.com/any-listen/any-listen/issues/180)).
- Fixed an issue where extension package downloads did not use the configured proxy settings ([#194](https://github.com/any-listen/any-listen/issues/194)).
- Fixed an issue where playlists could become out of sync with song lists in some cases.

### Security

- Added hash verification for extension packages during installation.

---

<!--- @lang: zh-cn -->

### 新增

- 新增 **「在线资源」** 板块，位于 _设置 > 在线资源_，默认关闭。
- 新增 **「忽略本地歌曲的同名及内嵌歌词」** 选项，位于 _设置 > 播放设置_。启用后会忽略本地歌曲同名 LRC 歌词及文件内嵌歌词，并尝试从其他渠道获取歌词。
- 新增 **「音频输出设备」** 设置，位于 _设置 > 播放设置_（[#161](https://github.com/any-listen/any-listen/issues/161)）。
- 歌曲切换模式新增 **「禁用歌曲切换」** 选项（[#161](https://github.com/any-listen/any-listen/issues/161)）。
- 新增 **「优先播放音质」** 选项，位于 _设置 > 播放设置_，默认 **128k**。
- 新增 **「扩展程序详情信息」** 界面，点击扩展列表的扩展项将显示该扩展的详细信息。
- 新增 **「歌词右键菜单」**，可用于调整歌词大小与歌词偏移。
- 新增 **「歌曲评论显示」** 功能，可在歌曲列表右键菜单与播放栏中使用。
- 新增 **「添加歌曲到列表时的位置」** 选项，位于 _设置 > 列表设置_，默认顶部。
- 新增 **「显示列表操作按钮」** 设置，默认开启。
- 新增 **「代理所有浏览器访问的外部资源」** 设置，默认开启，启用后所有在浏览器访问的外部资源经过服务端代理转发，以防 Referer 泄露 ([#226](https://github.com/any-listen/any-listen/issues/226))。
- 播放栏新增 **「收藏歌曲」** 按钮，点击可切换当前播放歌曲的收藏状态。
- 歌曲列表项新增歌曲序号与 **「播放」**、**「收藏」** 操作按钮。

### 优化

- 优化歌曲列表内封面加载机制，加快已加载过封面的显示速度 ([#156](https://github.com/any-listen/any-listen/issues/156))。
- 不再将 `_` 认为是多个歌手名字的分隔符（[#191](https://github.com/any-listen/any-listen/issues/191)）。
- 优化上下文菜单分割线实现效果（[#198](https://github.com/any-listen/any-listen/issues/198)）。
- 优化自定义滚动条在各平台上的显示效果。
- 允许通过弹窗头部拖动窗口。
- 移除 **「我的列表」** 条目前新增二次确认（[#234](https://github.com/any-listen/any-listen/issues/234)）。

### 修复

- 修复正在播放的 **「稍后播放」** 歌曲在重新加载播放器时被意外从播放列表移除的问题。
- 修复全屏模式下仍可更新 **「窗口大小设置」** 的问题。
- 修复全屏模式下更新 **「字体设置」** 不生效的问题（[#189](https://github.com/any-listen/any-listen/issues/189)）。
- 修复代理服务校验带参数 URL 异常的问题。
- 修复扩展翻译显示问题。
- 修复缓存被清空后，本地歌曲封面未优先从本地重新读取的问题。
- 修复读取某些 WebDAV 服务时，丢失第一项内容的问题（[#180](https://github.com/any-listen/any-listen/issues/180)）。
- 修复配置了代理时下载扩展文件未使用代理的问题（[#194](https://github.com/any-listen/any-listen/issues/194)）。
- 修复播放列表在某些情况下与歌单不同步更新的问题。

### 安全

- 安装扩展包时新增 hash 值校验。

## [0.8.0](https://github.com/any-listen/any-listen-web-server/compare/v0.7.0...v0.8.0) - 2026-04-20

<!--- @lang: en-us -->

### Added

- Added the **“Taoism”** theme. When enabled, the application will switch between your previously selected light‑color theme and the **“Blackout”** theme according to the system’s light/dark mode. ([#136](https://github.com/any-listen/any-listen/issues/136))
- Added a **“Use Polling to Watch for File Changes”** option in _Local List Settings_ to address issues reading from mounted remote drives ([#142](https://github.com/any-listen/any-listen/issues/142)).
- Added preliminary **cover display** in the *playlist list* (no custom covers yet; uses the cover from the first song in the list) and **song count** shown in playlists.

### Improved

- Improved sorting of search results within playlists.
- Improved the extension management system. Bubble notifications now appear when extensions fail to load or when updates are available.

### Fixed

- Fixed an issue where artist tag information in `wav` files was parsed as garbled text ([#132](https://github.com/any-listen/any-listen/issues/132)).
- Fixed an issue where a **WebDAV list** could only add up to 1 000 songs ([#134](https://github.com/any-listen/any-listen/issues/134)).
- Fixed playback or file‑reading failures caused by **file extension case sensitivity** ([#141](https://github.com/any-listen/any-listen/issues/141)).
- Fixed **WebDAV metadata** read errors.
- Fixed a conflict between playback cover and playlist song cover loading logic.
- Fixed an issue where song information in the **Playback History** list didn't update when the song in the original list was changed.
- Fixed an issue where the **“Resume playback position on launch”** setting did not take effect ([#150](https://github.com/any-listen/any-listen/issues/150)).
- Fixed an issue where some form fields remained editable via keyboard when disabled.

---

<!--- @lang: zh-cn -->

### 新增

- 新增 **“道法自然”主题**。勾选该主题时，应用会根据当前系统的亮/暗模式，在之前选定的亮色主题与 **“黑灯瞎火”** 主题之间切换。([#136](https://github.com/any-listen/any-listen/issues/136))
- 本地列表设置新增 **“使用轮询监听文件变动”** 选项，用于解决挂载的远程驱动器读取问题 ([#142](https://github.com/any-listen/any-listen/issues/142))。
- 在 **歌单列表** 中初步添加 **封面显示**（暂不支持自定义封面，自动取列表内第一首歌的封面作为歌单封面）与 **歌曲数量** 显示。

### 优化

- 优化歌单内歌曲搜索结果排序。
- 完善扩展管理系统，现在扩展加载失败或者有新版本时会有气泡提示。

### 修复

- 修复 `wav` 文件的艺术家标签信息解析为乱码的问题（[#132](https://github.com/any-listen/any-listen/issues/132)）。
- 修复 **WebDAV 列表** 最多只能添加 1000 首歌曲的问题（[#134](https://github.com/any-listen/any-listen/issues/134)）。
- 修复由于 **文件扩展名大小写敏感** 导致的播放或文件读取失败的问题（[#141](https://github.com/any-listen/any-listen/issues/141)）。
- 修复 **WebDAV 元数据** 读取错误。
- 修复播放封面与列表内歌曲封面加载逻辑冲突的问题。
- 修复**播放历史列表**中的歌曲信息在原始列表歌曲更新时未随之更新的问题。
- 修复 **“启动软件时是否恢复上次播放进度”** 设置不生效的问题（[#150](https://github.com/any-listen/any-listen/issues/150)）。
- 修复某些表单项在禁用状态仍可通过键盘编辑的问题。

## [0.7.0](https://github.com/any-listen/any-listen-web-server/compare/v0.6.1...v0.7.0) - 2026-02-16

<!--- @lang: en-us -->

Happy New Year! Let's keep working hard in the days ahead.

### Added

- Added **Song list sort options**: **File Created Time**, **File Updated Time**, and **File Size**. These sorting options are available in both the _Local List_ and _WebDAV List_.
- Added a **Maximize Window** feature that lets the application interface be maximized for larger or full‑screen display ([#112](https://github.com/any-listen/any-listen/issues/112), @lswxcs).
- Added a **Delayed Metadata Parsing** option for Local and WebDAV lists. Songs are added to lists quickly and their titles temporarily display the filename; metadata (tags) will be parsed on demand ([#111](https://github.com/any-listen/any-listen/issues/111)).
- Added a **List Reordering** feature for _My Lists_. When the lists area is focused, hold Ctrl (Command on macOS) to enter list reordering mode, then drag lists to rearrange their order.
- Added a **Pause on Output Device Change** option under _Settings > Playback Settings_. Disabled by default.

### Improved

- Improved window position handling: the app now remembers the window position from the previous session.
- Improved song-adding performance for local lists by adopting an **"add-first-then-parse"** strategy, significantly improving the speed of adding songs.
- Improved the cover art display on the **Now Playing** page ([#122](https://github.com/any-listen/any-listen/issues/122)).
- Improved the tooltip display for the **control buttons** ([#127](https://github.com/any-listen/any-listen/issues/127)).

### Fixed

- Fixed an issue where the **Update Popup** failed to correctly parse historical changelog entries.
- Fixed an issue where the app failed to complete initialization on startup ([#117](https://github.com/any-listen/any-listen/issues/117)).
- Fixed incorrect playback history when playing songs queued as **Play Later**.
- Fixed incorrect storage of playback history in _Shuffle_ playback mode.
- Fixed an issue where local songs with identical filenames could display incorrect cover art ([#125](https://github.com/any-listen/any-listen/issues/125)).
- Fixed an issue where the playback queue was not managed correctly when playing songs from the **Play Later** queue ([#131](https://github.com/any-listen/any-listen/issues/131)).

---

<!--- @lang: zh-cn -->

大家新年快乐，让我们在接下来的日子里继续努力~！

### 新增

- 新增 **歌曲列表排序方式**：**文件创建时间**、**文件更新时间**、**文件大小**，适用于 _本地列表_ 与 _WebDAV 列表_。
- 新增 **界面最大化** 功能，允许将应用界面最大化以获得更大或全屏显示（[#112](https://github.com/any-listen/any-listen/issues/112), @lswxcs）。
- 新增 **延迟解析歌曲信息** 选项（适用于本地列表与 WebDAV 列表）。歌曲将被快速加入列表，暂以文件名显示；标签元数据将在需要时按需解析（[#111](https://github.com/any-listen/any-listen/issues/111)）。
- 新增 **我的列表顺序调整** 功能：在列表区域获得焦点时，按住 Ctrl（macOS 上为 Command）进入列表重排模式，然后拖动列表以调整顺序。
- 新增 **输出设备改变时暂停播放** 选项，位于 _设置 > 播放设置_，默认关闭。

### 优化

- 优化窗口位置处理，应用现在会记住上一次的窗口位置。
- 优化本地列表歌曲添加性能，采用 **先添加再解析** 的策略，大幅提升添加速度。
- 优化 **播放详情页** 的封面显示（[#122](https://github.com/any-listen/any-listen/issues/122)）。
- 优化 **控制按钮** 的工具提示文本显示效果（[#127](https://github.com/any-listen/any-listen/issues/127)）。

### 修复

- 修复 **更新弹窗** 无法正确解析历史更新日志的问题。
- 修复应用在启动时无法完成初始化的问题（[#117](https://github.com/any-listen/any-listen/issues/117)）。
- 修复在播放 **稍后播放** 队列中的歌曲时，播放历史记录不正确的问题。
- 修复在 _随机播放_ 模式下播放记录存储不正确的问题。
- 修复了同名本地歌曲可能显示错误封面的问题（[#125](https://github.com/any-listen/any-listen/issues/125)）。
- 修复在播放 **稍后播放** 队列中的歌曲时，播放队列管理不正确的问题（[#131](https://github.com/any-listen/any-listen/issues/131)）。

## [0.6.1](https://github.com/any-listen/any-listen-web-server/compare/v0.6.0...v0.6.1) - 2026-01-07

<!--- @lang: en-us -->

### Fixed

- Fixed an issue where files in local or remote lists could be unexpectedly deleted when the **"Sync deletions"** option was enabled during list synchronization ([#107](https://github.com/any-listen/any-listen/issues/107)).

### Improved

- Added a confirmation dialog before bulk deleting local or remote (WebDAV) song files ([#107](https://github.com/any-listen/any-listen/issues/107)).

---

<!--- @lang: zh-cn -->

### 修复

- 修复在同步列表数据时，启用 **“同步删除”** 选项后，本地列表或远程列表的文件可能被意外删除的问题（[#107](https://github.com/any-listen/any-listen/issues/107)）。

### 优化

- 在批量删除本地或远程（WebDAV）歌曲文件之前新增二次确认弹窗（[#107](https://github.com/any-listen/any-listen/issues/107)）。

## [0.6.0](https://github.com/any-listen/any-listen-web-server/compare/v0.5.0...v0.6.0) - 2026-01-01

<!--- @lang: en-us -->

### Added

- Added a **Scan Subdirectories** option for the _WebDAV List_, supporting up to five directory levels.
- Added a **Remove Remote Tracks** option for the _WebDAV List_. When enabled, removing a track from the list will also delete the corresponding remote file.
- Added a **Remove Local Tracks** option for the _Local List_. When enabled, removing a track from the list will also delete the corresponding local file.
- Added an **Enable Cache** toggle for _WebDAV Tracks_, disabled by default. You can enable it at _Settings > Extension Settings > WebDAV_.
- Added an **Enable Debug Logs** toggle in the _WebDAV_ extension settings. You can enable it at _Settings > Extension Settings > WebDAV_.
- Added a **Clear Output** button on the _Logs Output_ page to clear the current output logs.
- Added **Resource Cache Management**, available under _Settings > Other Settings_, to view and clear cached resource sizes.
- Added **Song Data Cache Management**, available under _Settings > Other Settings_, to view and clear cached song metadata.
- Added **Disliked Songs Management**, available under _Settings > Other Settings_, to manage songs marked as disliked.

### Improved

- Improved **WebDAV track parsing** performance for faster metadata extraction.
- Optimized **external asset path handling** so the service no longer needs to be deployed at the domain root path ([#95](https://github.com/any-listen/any-listen/issues/95)).
- Improved the update popup's changelog display: it now shows the changelog in the user's selected language; if a translation for that language is not available, it falls back to English.

### Fixed

- Fixed an issue where song scanning failed when the _WebDAV List_ directory was set to empty or `/` while **Include Subdirectories** was selected.
- Fixed an issue where scanning subdirectories in the _WebDAV List_ could fail in certain cases.
- Fixed an issue where songs in the _WebDAV List_ could not be played ([#101](https://github.com/any-listen/any-listen/issues/101)).
- Fixed an issue where album cover links would not refresh after becoming invalid.
- Fixed an issue where the settings dropdown position could be calculated incorrectly.
- Fixed an issue that prevented reading directories on some WebDAV services ([#102](https://github.com/any-listen/any-listen/issues/102)).

### Changed

- By default, _WebDAV Tracks_ are no longer cached. Caching can be enabled manually in the WebDAV extension settings.

---

<!--- @lang: zh-cn -->

### 新增

- 在 _WebDAV 列表_ 中新增 **扫描子目录** 选项，最多支持 5 层目录。
- 在 _WebDAV 列表_ 中新增 **移除远程歌曲** 选项，启用后从列表中移除歌曲时会同步删除对应的远程文件。
- 在 _本地列表_ 中新增 **移除本地歌曲** 选项，启用后从列表中移除歌曲时会同步删除对应的本地文件。
- 在 _WebDAV 歌曲_ 中新增 **启用缓存** 开关（默认关闭）。可在 _设置 > 扩展设置 > WebDAV_ 中手动开启。
- 在 _WebDAV 扩展设置_ 中新增 **启用调试日志** 开关，可在 _设置 > 扩展设置 > WebDAV_ 中开启。
- 在 _日志输出_ 界面新增 **清空输出** 按钮，用于清空当前的输出日志。
- 新增 **资源缓存管理** 功能，位于 _设置 > 其他设置_，可查看并清理已缓存的资源大小。
- 新增 **歌曲数据缓存管理** 功能，位于 _设置 > 其他设置_，可查看并清理已缓存的歌曲元数据。
- 新增 **不喜欢的歌曲管理** 功能，位于 _设置 > 其他设置_，用于管理被标记为“不喜欢”的歌曲。

### 优化

- 优化 **WebDAV 歌曲解析** 性能，加快元数据读取速度。
- 优化 **对外资源路径处理**，服务不再需要部署在域名根路径（[#95](https://github.com/any-listen/any-listen/issues/95)）。
- 优化 **更新弹窗** 中的更新日志显示：现在会根据用户所选语言显示对应语言的更新日志；若未提供该语言的翻译，则回退为英语。

### 修复

- 修复当 _WebDAV 列表_ 目录设置为空或 `/` 且勾选 **包含子目录** 时导致歌曲扫描失败的问题。
- 修复 _WebDAV 列表_ 在某些情况下扫描子目录失败的问题。
- 修复 _WebDAV 列表_ 歌曲无法播放的问题（[#101](https://github.com/any-listen/any-listen/issues/101)）。
- 修复歌曲封面链接失效后未能刷新显示的问题。
- 修复设置界面下拉框位置计算异常的问题。
- 修复在某些 WebDAV 服务上无法读取目录的问题（[#102](https://github.com/any-listen/any-listen/issues/102)）。

### 变更

- 默认不再缓存 _WebDAV 歌曲_，如需缓存可在 WebDAV 扩展设置中手动开启。

## [0.5.0](https://github.com/any-listen/any-listen-web-server/compare/v0.4.0...v0.5.0) - 2025-11-28

### Added

- Added a **Cover Style** option for the Now Playing page under _Settings > Now Playing Page Settings > Cover Style_, offering **CD** and **Square** layouts.
- Added a **Show Title Bar Lyrics** toggle under _Settings > Playback Settings > Show Title Bar Lyrics_. Disabled by default.
- Added a **Show Media Control Bar Lyrics** toggle under _Settings > Playback Settings > Show Media Control Bar Lyrics_. Disabled by default.
- Added **Font Settings** under _Settings > General_.

### Improved

- Improved playlist insertion so a new playlist created via an existing one is placed immediately after the target.
- Improved frontend-backend connection logic and enhanced error messages when login fails.
- Docker images no longer run services as the root user ([#79](https://github.com/any-listen/any-listen/issues/79)).
- Improved WebDAV data reading logic for better compatibility with more WebDAV services.
- Streamlined WebDAV service list creation so the app prompts for a password and saves it automatically to extension settings when adding a new service.

### Fixed

- Fixed lingering callbacks not being deregistered when observing local list changes.
- Fixed internal extension logs not refreshing in real time.
- Fixed karaoke lyrics rendering issues on older browsers.

---

### 新增

- 新增 **播放详情页封面样式** 选项，位于 _设置 > 播放详情页设置 > 封面样式_，可选择 **CD** 或 **正方形** 样式。
- 新增 **「显示标题栏歌词」** 选项，位于 _设置 > 播放设置 > 显示标题栏歌词_，默认关闭。
- 新增 **「显示媒体控制栏歌词」** 选项，位于 _设置 > 播放设置 > 显示媒体控制栏歌词_，默认关闭。
- 新增 **「字体设置」**，位于 _设置 > 基本设置_。

### 优化

- 优化新列表创建位置，通过点击已有列表创建新列表时，新列表会立即插入到目标列表之后。
- 优化前端与后端的连接逻辑，并改进登录失败时的错误提示信息。
- Docker 镜像不再以 root 用户运行服务（[#79](https://github.com/any-listen/any-listen/issues/79)）。
- 优化 WebDAV 数据读取逻辑，改进与更多 WebDAV 服务的兼容性。
- 优化 WebDAV 服务列表创建流程，添加新 WebDAV 服务列表时应用会弹窗提示设置密码并自动保存至扩展设置。

### 修复

- 修复本地列表变更监听时残留回调未正确注销的问题。
- 修复内部扩展日志未实时更新的问题。
- 修复在低版本浏览器下卡拉 OK 歌词显示异常的问题。

## [0.4.0](https://github.com/any-listen/any-listen-web-server/compare/v0.3.0...v0.4.0) - 2025-09-30

### Added

- Added **"Local List"** creation. You can create a local list via _List right-click menu > New List > Local List_. The local list will automatically update its content according to the songs in the directory created on your device.
- Added the creation of **"Remote List"**.
- Added basic support for reading and playing songs from **"WebDAV services"**. You can use this feature via _Playlist right-click menu > New Playlist > Remote Playlist_.
- Added **`httpProxy`** setting and **`HTTP_PROXY`** environment variable for configuring the proxy server. After setting the proxy server, all traffic will be forwarded to the proxy server.
- Added a **"Swap translated lyrics and romanized lyrics"** option in _Settings > Playback Settings_.
- Added a **"Bold lyrics font"** option in _Settings > Playback Details_. Enabled by default.
- Added support for reading and playing Any Listen lyrics tag data.

### Improved

- Improved the update notification mechanism. Now shows error messages when update checks or downloads fail ([#59](https://github.com/any-listen/any-listen/issues/59)).
- Improved lyrics display on the song details page for better readability.
- Improved the lyric scrolling speed when lyric scrolling is not delayed.
- Reset extension store cache on each page load.
- Improved song information matching and song tag information reading.

### Fixed

- Fixed an issue where lyrics from the previous song may still display when switching to a song without lyrics.
- Fixed a potential playlist synchronization issue.

### Changed

- Swapped the positions of **"Translated lyrics"** and **"Romanized lyrics"**. If you prefer the original order, you can enable the **"Swap translated lyrics and romanized lyrics"** option to revert.

---

### 新增

- 新增 **「本地列表」** 的创建，可通过 _列表右键菜单 > 新建列表 > 本地列表_ 创建，本地列表会自动跟随本机创建的列表歌曲目录内容更新
- 新增 **「远程列表」** 的创建
- 新增对 **「WebDAV 服务」** 内歌曲基本的读取与播放支持，可以在 _列表右键菜单 > 新建列表 > 远程列表_ 使用
- 新增 **`httpProxy`** 设置及 **`HTTP_PROXY`** 环境变量来设置代理服务器，设置代理服务器后所有流量将会被转发到代理服务器
- 新增 **「调换翻译歌词与罗马音歌词位置」** 选项，位于 _设置 > 播放设置_
- 新增 **「加粗歌词字体」** 选项，位于 _设置 > 播放详情页设置_，默认启用
- 新增 Any Listen 歌词标签数据读取与播放

### 优化

- 优化版本更新提示机制，增加检查和下载更新失败时的错误信息提示（[#59](https://github.com/any-listen/any-listen/issues/59)）
- 优化歌曲详情页的歌词显示效果，提升可读性
- 优化不延迟歌词滚动时的歌词滚动速度
- 每次加载页面时重置扩展商店缓存
- 优化歌曲信息匹配及歌曲标签信息读取

### 修复

- 修复从有歌词的歌曲切到无歌词的歌曲时，可能出现仍然显示上一首歌曲的歌词的问题
- 修复潜在播放列表同步问题

### 变更

- 调换 **「翻译歌词」** 和 **「罗马音歌词」** 的位置，若你想要恢复默认的行为，可开启 **「调换翻译歌词与罗马音歌词位置」** 选项

## [0.3.0](https://github.com/any-listen/any-listen-web-server/compare/v0.2.0...v0.3.0) - 2025-07-06

### Added

- Added lyric alignment setting on the playback details page
- Added Karaoke lyrics setting

### Optimized

- Adjusted the layout of control buttons on the playback bar
- Optimized the display effect of the changelog

### Fixed

- Fixed the issue where ambient sound effects failed to load

### Changed

- Updated default values for the playback details page, playback bar, and other default settings

---

### 新增

- 添加设置-播放详情页设置-歌词对齐方式设置
- 添加设置-播放设置-是否启用卡拉OK歌词设置

### 优化

- 调整播放栏控制按钮布局
- 优化更新日志显示效果

### 修复

- 修复环境音效加载失败的问题

### 变更

- 更新播放详情页、播放栏等默认设置的默认值

## [0.2.0](https://github.com/any-listen/any-listen-web-server/compare/v0.1.0...v0.2.0) - 2025-06-22

### Added

- Added the ability to add songs by selecting a folder, which will scan the selected directory and its subdirectories for songs
- Added extension management
- Added version checking
- Added icons to the navigation menu
- Improved proxy handling
- Added playback bar style settings
- Added extension icon display
- Added online extension store list loading and online extension installation/upgrading
- Added basic playback details page
- Added settings for playback details, playback settings for displaying lyric translations and romaji

### Improved

- Improved version check popup UI and fixed new version content display issues
- Improved virtual scrollbar appearance
- Updated scroll handling for better performance

### Fixed

- Fixed Flac file lyric reading issues
- Fixed issues when `allowPublicDir` is set to `/`
- Fixed music cover size issue in playback bar on Safari browser
- Fixed notification bubbles being covered by popups
- Fixed playlist synchronization issues
- Fixed played list update issues

---

### 新增

- 新增选择文件夹的方式添加歌曲，将会扫描所选目录及子目录内的歌曲
- 添加扩展管理
- 添加版本检查
- 为导航菜单添加图标
- 完善代理处理
- 新增播放栏样式设置
- 添加扩展图标显示
- 添加在线扩展商店列表加载与在线扩展安装、升级
- 添加基础的播放详情页
- 添加设置-播放详情设置，播放设置-显示歌词翻译、罗马音设置

### 优化

- 优化版本检查弹窗 UI 及修复新版本内容显示问题
- 优化虚拟滚动条显示效果
- 更新滚动处理以提高性能

### 修复

- 修复 Flac 文件歌词读取问题
- 修复 `allowPublicDir` 为 `/` 时出现的问题
- 修复 Safari 浏览器播放栏音乐图片大小问题
- 修复通知气泡被弹出层遮挡的问题
- 修复播放列表同步问题
- 修复已播放列表更新问题

## 0.1.0 - 2025-01-26

First version 🎉
