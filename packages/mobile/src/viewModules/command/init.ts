import { appEvent } from '@/app'
import { executeCommand as remoteExecuteCommand } from '@/modules/command'
import { commandEvent as remoteCommandEvent } from '@/modules/command/event'

import { executeCommand } from './actions'
import { commandEvent } from './event'

export const initCommand = () => {
  appEvent.on('inited', () => {
    commandEvent.register('mainCommand', async (cmd, ...args) => {
      return remoteExecuteCommand(cmd, ...args)
    })
    remoteCommandEvent.register('viewMainCommand', async (cmd, ...args) => {
      return executeCommand(cmd, ...args)
    })
  })
}
