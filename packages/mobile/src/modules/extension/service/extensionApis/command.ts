import { logs } from '@/modules/logs'

import { internalExtensionContextState } from '../internalExtension/state'
import { extensionState } from '../state'
import { executeCommand as executeExtensionCommand } from '../vm/hostContext/preloadFuncs'

export const executeCommand = async (fullCommand: string, args: unknown[]) => {
  const command = extensionState.resourceList.commands.find((item) => item.fullCommand === fullCommand)
  if (!command) throw new Error(`Command ${fullCommand} not found`)
  const context = internalExtensionContextState.contexts.get(command.extensionId)
  if (context) return context.context.executeCommand!(command.command, args)
  return executeExtensionCommand(command.extensionId, command.command, args)
}

export const createCommand = (extension: AnyListen.Extension.Extension) => {
  return {
    executeCommand: async (command: string, args: unknown[]) => {
      if (extensionState.enableDebug) {
        logs.ExtensionService.logcat.debug(`[Command] ${extension.id} - ${command}`, args)
      }
      return executeCommand(command, args)
    },
    async getCommands(filterInternal = false) {
      return extensionState.resourceList.commands.map((c) => c.fullCommand)
    },
  } as const
}
