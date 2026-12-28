import { useSyncExternalStore } from 'react'

import { i18n, languageChangeEvent, type Message } from '@/i18n'
import { VIEW_MAIN_COMMANDS, MAIN_COMMANDS } from '@/shared/command'
import { extI18n, extI18nMessageChangedEvent } from '@/viewModules/extension/i18n'
import { extensionEvent } from '@/viewModules/extension/store/event'
import { extensionState } from '@/viewModules/extension/store/state'

const allCommands = [...VIEW_MAIN_COMMANDS, ...MAIN_COMMANDS]
const excludedCommands: typeof allCommands = ['run', 'focusSearchInput']

const visibleCommands = [...allCommands.filter((cmd) => !excludedCommands.includes(cmd))]

const buildCommands = (all: boolean, resourceList: AnyListen.Extension.ResourceList): AnyListen.Extension.Command[] => {
  let cmds: AnyListen.Extension.Command[] = [
    ...(all ? allCommands : visibleCommands).map((cmd) => {
      const tKey = `command.${cmd}.desc`
      const desc = i18n.t(tKey as keyof Message)
      // i18n.t('command.desktopLyric.showToggle')
      return {
        extensionId: '',
        extensionName: '',
        fullCommand: cmd,
        command: cmd,
        name: i18n.t(`command.${cmd}`),
        description: desc === tKey ? undefined : desc,
      } satisfies AnyListen.Extension.Command
    }),
    ...resourceList.commands
      .filter((c) => !c.hidden)
      .map((cmd) => {
        return {
          ...cmd,
          command: `Extension: ${cmd.command}`,
          name: i18n.t('command.space.extension') + extI18n.t(cmd.extensionId, cmd.name),
          description: cmd.description ? extI18n.t(cmd.extensionId, cmd.description) : undefined,
          extensionName: extI18n.t(cmd.extensionId, cmd.extensionName),
        }
      }),
  ]
  return cmds
}
const commandSnapshots = new Map<
  boolean,
  {
    resourceList: AnyListen.Extension.ResourceList
    locale: string
    message: Record<string, string>
    list: AnyListen.Extension.Command[]
  }
>()
const getCommandsSnapshot = (all: boolean) => {
  const resourceList = extensionState.resourceList
  const locale = i18n.locale
  const message = extI18n.message
  const prev = commandSnapshots.get(all)
  if (prev?.resourceList === resourceList && prev.locale === locale && prev.message === message) {
    return prev.list
  }
  const list = buildCommands(all, resourceList)
  commandSnapshots.set(all, { resourceList, locale, message, list })
  return list
}
const getVisibleCommandsSnapshot = () => getCommandsSnapshot(false)
const getAllCommandsSnapshot = () => getCommandsSnapshot(true)
const subscribeCommands = (callback: () => void) => {
  const unsub = extensionEvent.on('resourceListUpdated', callback)
  const unsub2 = extI18nMessageChangedEvent.on(callback)
  const unsub3 = languageChangeEvent.on(callback)
  return () => {
    unsub()
    unsub2()
    unsub3()
  }
}
export const useCommands = (all?: boolean) => {
  return useSyncExternalStore(subscribeCommands, all ? getAllCommandsSnapshot : getVisibleCommandsSnapshot)
}
