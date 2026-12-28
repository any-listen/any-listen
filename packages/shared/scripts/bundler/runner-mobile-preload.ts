import colors from 'picocolors'
import { createLogger } from 'vite'

import { runBuildWorkerStatus, taskTools } from './utils'

const logger = createLogger('info')

const runMainThread = async () => {
  taskTools.addTask('extension-preload', async () =>
    runBuildWorkerStatus('extension-preload', () => {
      logger.info(colors.green('\nextension-preload rebuilt successfully'))
    })
  )
  await taskTools.runTasks()
}

void runMainThread()
  .then(() => {
    process.exit(0)
  })
  .catch((error: unknown) => {
    console.error(error)
    process.exit(1)
  })
