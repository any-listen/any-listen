import { execFileSync, spawn, type ChildProcess } from 'node:child_process'

import colors from 'picocolors'
import { createLogger } from 'vite'

import { runBuildWorkerStatus, taskTools } from './utils'

const logger = createLogger('info')

const runMainThread = async () => {
  const isProduction = process.env.NODE_ENV === 'production'
  const command = isProduction ? 'pack:android' : 'dev'
  let child: ChildProcess | undefined
  let stopping = false
  let pending = false
  let ready = false

  const stopChild = () => {
    if (!child?.pid || child.exitCode !== null || child.signalCode !== null) return
    try {
      if (process.platform === 'win32') {
        execFileSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
      } else {
        process.kill(-child.pid, 'SIGTERM')
      }
    } catch (error) {
      console.error('Failed to stop Android build:', error)
    }
  }

  const runAndroid = () => {
    if (!ready || child) {
      pending = true
      if (child && !stopping) {
        stopping = true
        stopChild()
      }
      return
    }

    pending = false
    stopping = false
    child = spawn('pnpm', ['-F', 'mobile', command], {
      stdio: 'inherit',
      shell: process.platform === 'win32',
      detached: process.platform !== 'win32',
    })
    process.once('exit', stopChild)
    child.on('error', (error) => {
      console.error(error)
    })
    child.on('close', (code) => {
      process.removeListener('exit', stopChild)
      child = undefined
      if (isProduction) {
        process.exit(code ?? 1)
      }
      if (code !== 0 && !stopping) logger.error(colors.red(`Android build failed (exit code: ${code ?? 'unknown'})`))
      if (pending) runAndroid()
    })
  }

  taskTools.addTask('extension-preload', async () =>
    runBuildWorkerStatus('extension-preload', () => {
      logger.info(colors.green('\nextension-preload rebuilt successfully'))
      runAndroid()
    })
  )
  await taskTools.runTasks()
  ready = true
  runAndroid()
}

void runMainThread().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
