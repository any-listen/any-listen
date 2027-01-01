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
- Fixed an issue where the **Automatic Updates** option was not disabled on systems that do not support automatic updates ([#585](https://github.com/any-listen/any-listen/issues/585)).
- Fixed an issue where the song information update time was not updated, which affects data merging in the data sync feature.
- Fixed an issue where removing the currently playing song from the playlist did not automatically skip to the next song in non-shuffle playback mode.

### Other

- Updated Electron to v44 and dropped support for Linux armv7l ([#630](https://github.com/any-listen/any-listen/issues/630), [#274](https://github.com/any-listen/any-listen/issues/274)).

### Extension System

- Updated the extension API parameters.

---

<!--- @lang: zh-cn -->

Any Listen 移动版（Android）已经发布，目前已支持 PC 端大部分功能，缺失功能会继续补齐，可以去下载体验：[https://github.com/any-listen/any-listen-mobile/releases](https://github.com/any-listen/any-listen-mobile/releases)。

### 新增

- 在扩展界面添加官方维护徽章标识（[#358](https://github.com/any-listen/any-listen/issues/358)）。
- 新增越南语翻译（[#595](https://github.com/any-listen/any-listen/issues/595)，@khac88）。

### 优化

- 优化歌曲匹配机制。
- 优化远程歌曲标签解析机制，提高解析成功率（[#608](https://github.com/any-listen/any-listen/issues/608)，@Borewit）。
- 歌词获取失败的错误消息不再显示到播放栏（[#613](https://github.com/any-listen/any-listen/issues/613)）。

### 修复

- 修复解析本地文件时歌手名称为空的问题（[#569](https://github.com/any-listen/any-listen/issues/569)）。
- 修复添加不喜欢的歌曲时规则未转义的问题（[#563](https://github.com/any-listen/any-listen/issues/563)）。
- 修复切换语言时，搜索框下拉命令列表未同步更新的问题（[#575](https://github.com/any-listen/any-listen/issues/575)）。
- 修复在不支持自动更新的系统上，**「自动更新」**选项未被禁用的问题（[#585](https://github.com/any-listen/any-listen/issues/585)）。
- 修复歌曲信息更新时间未被更新的问题（这影响数据同步功能的数据合并）。
- 修复非随机播放模式下移除播放列表内正在播放的歌曲时未自动切歌的问题。

### 其他

- 更新 Electron 到 v44，不再支持 Linux armv7l（[#630](https://github.com/any-listen/any-listen/issues/630)，[#274](https://github.com/any-listen/any-listen/issues/274)）。

### 扩展系统

- 更新扩展 API 参数。
