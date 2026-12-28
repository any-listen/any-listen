import { setMessage } from '@/i18n'

import { warpHostFuncs } from './monileHostFuncs'
import { createMsg2call } from './preload'

interface HostCallFuncs {
  extension: AnyListen.ExtensionVM.Extension
  hostFuncs: AnyListen.HostFuncs
  clientType: AnyListen_API.ClientType
  platform: AnyListen_API.Platform
  arch: AnyListen_API.Architecture
  locale: AnyListen_API.Locale
  version: string
  utils: NonNullable<AnyListen.ExtensionVM.VMContext['vmFeature']>
}

export const hostContext = {} as unknown as HostCallFuncs

export const initState = (key: string, env: AnyListen.ExtensionVM.Env, extension: AnyListen.ExtensionVM.Extension) => {
  hostContext.extension = extension
  hostContext.arch = env.arch
  hostContext.locale = env.locale
  hostContext.clientType = env.clientType
  hostContext.platform = env.platform
  hostContext.version = env.version
  setMessage(env.i18nMessages)

  hostContext.utils = globalThis.vmFeature!
  delete globalThis.vmFeature

  const localOnMessage = globalThis.onmessage!
  const localPostMessage = globalThis.postmessage!
  delete globalThis.onmessage
  delete globalThis.postmessage

  const msg2call = createMsg2call((message) => {
    if (import.meta.env.VITE_IS_MOBILE) {
      localPostMessage(JSON.stringify([key, message]) as unknown as [string, unknown])
    } else {
      localPostMessage([key, message])
    }
  })
  localOnMessage((message) => {
    if (import.meta.env.VITE_IS_MOBILE) {
      message = JSON.parse(message as unknown as string) as [string, unknown]
    }
    const [_key, _message] = message
    if (_key !== key) return
    msg2call.message(_message)
  })
  hostContext.hostFuncs = msg2call.remote
  if (import.meta.env.VITE_IS_MOBILE) {
    hostContext.hostFuncs = warpHostFuncs(hostContext.hostFuncs)
  }
}
