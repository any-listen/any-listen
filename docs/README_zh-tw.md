<p align="center"><a href="https://github.com/any-listen/any-listen"><img height="110" src="./images/header-logo.svg" alt="any-listen logo"></a>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<a href="https://github.com/any-listen/any-listen"><img height="86" src="./images/header-name.svg" alt="any-listen name"></a></p>

<p align="center">一款跨平台的私人音樂播放服務</p>

<br />

[English](../README.md) | [简体中文](README_zh.md) | **繁體中文**

專案仍在積極開發中，目前提供 **桌面版**、**行動版（Android）** 與 **網頁版服務**。

## 特性

- 新增並播放本機歌曲（普通清單、本機清單）
- 新增並播放儲存在 WebDAV 的歌曲（遠端清單）
- 線上匹配歌曲資訊（封面、歌詞，需至擴充管理安裝對應擴充）
- 新增並播放線上資源（歌單、排行榜等，需至擴充管理安裝對應擴充）
- 實驗性音效
- 卡拉 OK 歌詞、標題列歌詞

## 桌面版 & 行動版

前往 Release 下載最新版本並安裝即可：

- 桌面版：[https://github.com/any-listen/any-listen-desktop/releases](https://github.com/any-listen/any-listen-desktop/releases)
- 行動版：[https://github.com/any-listen/any-listen-mobile/releases](https://github.com/any-listen/any-listen-mobile/releases)

## 網頁版

可以直接部署到伺服器，或使用 Docker 部署。部署流程、環境變數和原始碼編譯，詳見[部署指南](docker-server_zh-tw.md)。

## 貢獻

歡迎貢獻 PR。提交 issue 或 PR 前請閱讀[貢獻指南](../CONTRIBUTING.md)。為了讓 PR 更順利合併，請留意以下事項：

- 對於新增新功能的 PR，建議在提交 PR 前先建立 Issue 進行說明，以確認該功能是否確實需要。
- 對於修復 bug 的 PR，請提供修復前後的說明及重現方式。
- 對於其他類型的 PR，則適當附上說明。

貢獻步驟：

1. 複製本倉庫並切換至 `dev` 分支開發；
2. 提交 PR 至 `dev` 分支。

## 授權

本專案基於 Affero 通用公共授權條款（AGPL）v3.0 並附加以下條款：

- 嚴禁商業用途，除非已獲得原作者書面許可。
- 完整細則請參閱 [LICENSE 文件](../LICENSE)。
