import { setMessage } from '@/i18n'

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
    localPostMessage(key, message)
  })
  localOnMessage(key, (_key, message) => {
    if (_key !== key) return
    msg2call.message(message)
  })
  hostContext.hostFuncs = msg2call.remote
}
