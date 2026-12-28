import { versionEvent } from './event'
import { type State, versionState } from './state'

export const initCurrentVersionInfo = ({ ignoreVersion, progress, ...info }: AnyListen.CurrentVersionInfo) => {
  versionState.ignoreVersion = ignoreVersion
  versionState.progress = progress
  versionState.versionInfo = info
  versionEvent.ignore_version_updated(ignoreVersion)
  versionEvent.download_progress_updated(progress)
  versionEvent.updated(versionState.versionInfo)

  if (versionState.versionInfo.status != 'checking' && !versionState.versionInfo.isLatest) {
    versionEvent.new_version_available(versionState.versionInfo.newVersion, ignoreVersion)
  }
}

export const setIgnoreVersion = (version: State['ignoreVersion']) => {
  versionState.ignoreVersion = version
  versionEvent.ignore_version_updated(version)
}
export const setProgress = (info: State['progress']) => {
  versionState.progress = info
  versionEvent.download_progress_updated(versionState.progress)
}

export const setUpdateInfo = (info: AnyListen.IPCCommon.UpdateInfo) => {
  const versionInfo = versionState.versionInfo
  switch (info.type) {
    case 'checking':
      versionState.versionInfo = { ...versionInfo, status: 'checking' }
      versionEvent.updated(versionState.versionInfo)
      break
    case 'not_available':
      versionState.versionInfo = { ...versionInfo, isLatest: true, status: 'idle', newVersion: info.info }
      versionEvent.updated(versionState.versionInfo)
      break
    case 'available': {
      const { ignoreVersion, isAutoUpdate, ...newVersion } = info.info
      versionState.versionInfo = { ...versionInfo, isLatest: false, status: 'idle', newVersion }
      versionState.ignoreVersion = ignoreVersion
      versionEvent.ignore_version_updated(ignoreVersion)
      versionEvent.updated(versionState.versionInfo)
      versionEvent.new_version_available(newVersion, ignoreVersion)
      break
    }
    case 'downloaded':
      versionState.versionInfo = { ...versionInfo, status: 'downloaded' }
      versionEvent.updated(versionState.versionInfo)
      versionEvent.downloaded()
      break
    case 'download_progress':
      if (versionInfo.status != 'downloading' && versionInfo.status !== 'downloaded') {
        versionState.versionInfo = { ...versionInfo, status: 'downloading' }
        versionEvent.updated(versionState.versionInfo)
      }
      versionState.progress = info.info
      versionEvent.download_progress_updated(info.info)
      break
    case 'error': {
      const preStatus = versionInfo.status
      versionState.versionInfo = { ...versionInfo, status: 'error' }
      versionEvent.updated(versionState.versionInfo)
      versionEvent.error(preStatus, info.message)
      break
    }
  }
}
