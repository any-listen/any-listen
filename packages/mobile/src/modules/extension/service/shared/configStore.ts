import { joinPath } from '@/shared/nativeModules/fileSystem'
import Store from '@/shared/Store'

import { extensionEvent } from '../event'

const stores = new Map<string, Store>()

const getStore = async (extension: AnyListen.Extension.Extension) => {
  let store = stores.get(extension.id)
  if (store) return store
  try {
    store = new Store(joinPath(extension.dataDirectory, 'configuration.json'), false, true)
    await store.waitInit()
  } catch (err) {
    extensionEvent.error(`init config store error: ${(err as Error).stack ?? (err as Error).message}`)
    store = new Store(joinPath(extension.dataDirectory, 'configuration.json'), true, true)
    await store.waitInit()
  }
  stores.set(extension.id, store)
  return store
}

export const getConfig = async (extension: AnyListen.Extension.Extension) => {
  const store = await getStore(extension)
  return store.getAll<Record<string, unknown>>()
}

export const saveConfig = async (extension: AnyListen.Extension.Extension, config: Record<string, unknown>) => {
  const store = await getStore(extension)
  await store.override(config)
}

export const unloadConfig = async (extension: AnyListen.Extension.Extension) => {
  stores.delete(extension.id)
}
