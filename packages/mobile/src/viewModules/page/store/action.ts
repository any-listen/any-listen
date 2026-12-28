import {
  closeMessageBox as closeMessageBoxDialog,
  showMessageBox as showMessageBoxDialog,
  showNotifyBox,
} from '@/components/apis/dialog/messageBox'
import { closeInputBox, showInputBox as showInputBoxModal } from '@/components/apis/inputModal/inputBox'
import { navigate } from '@/navigation/navigate'
import { isNavRoute, LIBRARY_SCREEN } from '@/navigation/screenNames'
import { navigationState } from '@/navigation/state'

import { setScrollListTo } from './commit'
import { pageEvent } from './event'

export const scrollListTo = (listId: string, source: AnyListen.Player.SourceType, musicInfo: AnyListen.Music.MusicInfo) => {
  setScrollListTo({ listId, source, musicInfo })

  if (isNavRoute(navigationState.currentRoute)) {
    navigate(LIBRARY_SCREEN)
  }

  pageEvent.scrollListTo(listId, source, musicInfo.id)
}

export const showMessageBox: AnyListen.IPC.ClientIPC['showMessageBox'] = async (key, extId, options) => {
  if (options.modal) return showMessageBoxDialog(extId, key, options)
  return showNotifyBox(extId, key, options)
}

export const showInputBox: AnyListen.IPC.ClientIPC['showInputBox'] = async (key, extId, options, validateInput) => {
  return showInputBoxModal(
    {
      ...options,
      validateInput,
    },
    key,
    extId
  )
}

export const closeMessageBox: AnyListen.IPC.ClientIPC['closeMessageBox'] = async (key) => {
  closeMessageBoxDialog(key)
  closeInputBox(key)
}
