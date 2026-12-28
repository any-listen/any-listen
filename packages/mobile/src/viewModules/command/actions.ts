import { STORE_NAMES } from '@any-listen/common/constants'

import { VIEW_MAIN_ALL_COMMANDS } from '@/shared/command'
import { getData, LOCAL_STORE_KEYS, setData } from '@/shared/storage'

import { commandEvent } from './event'

const LAST_USED_COMMANDS_KEY = `${STORE_NAMES.DATA}/${LOCAL_STORE_KEYS.lastUsedCommands}`
const MAX_LAST_USED_COMMANDS = 20

export const executeCommand = async (command: string, ...args: unknown[]): Promise<unknown> => {
  if (VIEW_MAIN_ALL_COMMANDS.includes(command as (typeof VIEW_MAIN_ALL_COMMANDS)[number])) {
    return commandEvent.viewMainCommand(command as (typeof VIEW_MAIN_ALL_COMMANDS)[number], ...args)
  }
  return commandEvent.mainCommand(command, ...args)
}

export const executeLocalCommand = async (cmd: (typeof VIEW_MAIN_ALL_COMMANDS)[number], ...args: unknown[]) => {
  return commandEvent.viewMainCommand(cmd, ...args)
}

let lastUsedCommands: string[] | null = null
let loadingLastUsedCommands: Promise<string[]> | null = null

export const getLastUsedCommands = async (): Promise<string[]> => {
  if (lastUsedCommands) return lastUsedCommands
  loadingLastUsedCommands ??= getData<string[]>(LAST_USED_COMMANDS_KEY)
    .catch(() => null)
    .then((list) => (Array.isArray(list) ? list : []))
  return loadingLastUsedCommands
}

export const setLastUsedCommand = async (command: string): Promise<void> => {
  const commands = [...(await getLastUsedCommands())]
  const index = commands.indexOf(command)
  if (index != -1) commands.splice(index, 1)
  commands.unshift(command)
  if (commands.length > MAX_LAST_USED_COMMANDS) commands.length = MAX_LAST_USED_COMMANDS
  lastUsedCommands = commands
  loadingLastUsedCommands = Promise.resolve(commands)
  await setData(LAST_USED_COMMANDS_KEY, commands)
}
