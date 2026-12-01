import { logFormat } from '@any-listen/common/tools'
import { dateFormat } from '@any-listen/common/utils'

import { extensionEvent } from '../../../event'

export const createLogcat = (extension: AnyListen.Extension.Extension, logcat: (message: string) => void) => {
  return {
    logcat: (info) => {
      if (info.message.length > 50000) {
        info.message = `${info.message.substring(0, 50000)}...`
      }
      if (import.meta.env.DEV && info.type !== 'debug' && info.type !== 'info') {
        console.log(`[ExtensionHost ${dateFormat(info.timestamp)} ${info.type.toUpperCase()} - ${info.id}] ${info.message}`)
      }
      // console.log(`[ExtensionHost ${dateFormat(info.timestamp)} ${info.type.toUpperCase()} - ${info.id}] ${info.message}`)
      // console.log('logcat', info)
      logcat(logFormat(info))
      extensionEvent.logOutput(info)
    },
  } satisfies Pick<AnyListen.IPCExtension.PreloadIPCActions, 'logcat'>
}
