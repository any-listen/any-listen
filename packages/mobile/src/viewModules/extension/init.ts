import { appEvent } from '@/app'

import { setMessages } from './i18n'
import {
  getExtensionErrorMessage,
  getExtensionList,
  getOnlineExtensionList,
  getResourceList,
  getNewVersionInfo,
  registerRemoteExtensionEvent,
  setCrash,
  setList,
  setResourceList,
  setNewVersionInfo,
} from './store/actions'
import { setOnlineExtension } from './store/commit'
import { extensionEvent } from './store/event'
import { extensionState } from './store/state'

const init = async () => {
  const message = await getExtensionErrorMessage()
  setCrash(message)
  if (message == null) {
    await Promise.all([
      getExtensionList().then((list) => {
        console.log('Extension list:', list.length)
        setList(list)
        setMessages(list)
      }),
      getResourceList().then((list) => {
        console.log('Resource list:', list.commands.length, Object.keys(list.resources).length, list.listProvider.length)
        setResourceList(list)
      }),
      getNewVersionInfo().then((info) => {
        setNewVersionInfo(info)
      }),
    ])
  } else console.error('[ExtensionHost]', message)
}

export const initExtension = () => {
  appEvent.on('inited', () => {
    registerRemoteExtensionEvent()
    extensionEvent.on('listChanged', (isChanged) => {
      if (extensionState.onlineExtensionList.length) setOnlineExtension(extensionState.onlineExtensionList)

      if (isChanged) setMessages(extensionState.extensionList)
    })
    appEvent.on('locale_change', () => {
      if (extensionState.onlineExtensionList.length) {
        void getOnlineExtensionList()
      }
    })
    void init()
  })
}
