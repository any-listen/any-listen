import { EXTENSION } from '@any-listen/common/constants'

import { extensionService, extensionState } from '@/modules/extension/service'
import { Dirs, existsFile, joinPath, mkdir, unlink, writeFile } from '@/shared/nativeModules/fileSystem'
import { randomUUID } from '@/shared/nativeModules/utils/crypto'

type Report = (name: string, passed: boolean, detail?: string) => void

const DEVICE_TEST_EXTENSION_SCRIPT = `
globalThis.deviceTestInitialCommands = globalThis.deviceTestCallHost('getCommands')
globalThis.deviceTestCommandCount = 0
globalThis.deviceTestExecuteCommand = async (name, args) => {
  if (name !== 'inspect') throw new Error('Unknown test command')
  if (args[0] === 'check-config') return globalThis.deviceTestConfigChange
  return {
    marker: 'device-extension-executed',
    count: ++globalThis.deviceTestCommandCount,
    args,
    initialCommands: await globalThis.deviceTestInitialCommands,
    commands: await globalThis.deviceTestCallHost('getCommands'),
  }
}
`

export const runExtensionServiceSmoke = async (report: Report, cancelled: () => boolean) => {
  const id = `device-test-${(await randomUUID()).replace(/[^a-zA-Z0-9-]/g, '')}`
  const root = joinPath(Dirs.CacheDir, id)
  const extensionDir = joinPath(root, 'extensions')
  const packageDir = joinPath(extensionDir, id)
  let created = false
  let configured = false
  const previousState = { ...extensionState }
  const checkCancelled = () => {
    if (cancelled()) throw new Error('Device test cancelled')
  }
  const check = (name: string, passed: boolean, detail = '') => {
    report(name, passed, detail)
    if (!passed) throw new Error(`${name}: ${detail}`)
    checkCancelled()
  }
  try {
    if (!Dirs.CacheDir.startsWith('/') || (await existsFile(root))) throw new Error('Unsafe or existing test directory')
    if (extensionState.extensions.length || extensionState.extensionDir) throw new Error('Extension service is already in use')
    checkCancelled()
    await mkdir(root)
    created = true
    await mkdir(packageDir)
    await writeFile(
      joinPath(packageDir, EXTENSION.mainifestName),
      JSON.stringify({
        id,
        name: 'Temporary device test',
        version: '1.0.0',
        main: 'index.js',
        grant: [],
        contributes: { commands: [{ command: 'inspect', name: 'Inspect device test' }] },
      })
    )
    await writeFile(joinPath(packageDir, 'index.js'), DEVICE_TEST_EXTENSION_SCRIPT)
    checkCancelled()
    await extensionService.setExtensionState({
      clientType: 'mobile',
      locale: 'en-us',
      configFilePath: joinPath(root, 'settings.json'),
      extensionDir,
      dataDir: joinPath(root, 'data'),
      tempDir: joinPath(root, 'temp'),
      onlineExtensionHost: 'http://127.0.0.1:1',
      gHMirrorHosts: '',
      enableDebug: false,
    })
    configured = true
    await extensionService.loadLocalExtensions()
    let extension = (await extensionService.getLocalExtensionList()).find((item) => item.id === id)
    check('Service loadLocalExtensions', !!extension && extension.enabled && !extension.loaded, JSON.stringify(extension))
    await extensionService.startExtensions()
    extension = (await extensionService.getLocalExtensionList()).find((item) => item.id === id)
    check('Service startExtensions', !!extension?.loaded, extension?.errorMessage ?? '')
    const command = `${id}:inspect`
    const verifyCommand = async (name: string, expectedCount: number) => {
      const result = (await extensionService.executeCommand(command, ['device-argument'])) as {
        marker?: string
        count?: number
        args?: unknown[]
        initialCommands?: unknown
        commands?: unknown
      }
      check(
        name,
        result.marker === 'device-extension-executed' &&
          result.count === expectedCount &&
          result.args?.[0] === 'device-argument' &&
          Array.isArray(result.initialCommands) &&
          Array.isArray(result.commands) &&
          result.commands.includes(command),
        JSON.stringify(result)
      )
    }
    await verifyCommand('Extension execution and bidirectional message2call', 1)
    await extensionService.updateExtensionSettings(id, { deviceSetting: 'updated' })
    const configEvent = (await extensionService.executeCommand(command, ['check-config'])) as [string[], Record<string, unknown>]
    check(
      'Configuration change reaches extension',
      configEvent[0].includes('deviceSetting') && configEvent[1].deviceSetting === 'updated',
      JSON.stringify(configEvent)
    )
    await extensionService.disableExtension(id)
    extension = (await extensionService.getLocalExtensionList()).find((item) => item.id === id)
    let disabledCommandRejected = false
    try {
      await extensionService.executeCommand(command, [])
    } catch {
      disabledCommandRejected = true
    }
    check(
      'Disable stops extension and removes command',
      !!extension && !extension.enabled && !extension.loaded && disabledCommandRejected
    )
    await extensionService.startExtensions()
    check('Disabled extension stays stopped', !extension?.loaded)
    await extensionService.loadLocalExtensions()
    extension = (await extensionService.getLocalExtensionList()).find((item) => item.id === id)
    check('Disabled state persists after reload', !!extension && !extension.enabled && !extension.loaded)
    await extensionService.enableExtension(id)
    check('Enable starts extension', !!extension?.enabled && !!extension.loaded, extension?.errorMessage ?? '')
    await verifyCommand('Bridge after enable', 1)
    await verifyCommand('Command state before restart', 2)
    await extensionService.restartExtension(id)
    check('Restart starts a fresh context', !!extension?.loaded, extension?.errorMessage ?? '')
    await verifyCommand('Bridge after restart', 1)
  } catch (error) {
    if (!cancelled()) report('Extension service test', false, String(error))
  } finally {
    let stopped = true
    if (configured) {
      const extension = (await extensionService.getLocalExtensionList()).find((item) => item.id === id)
      if (extension?.loaded) {
        try {
          await extensionService.disableExtension(id)
        } catch (error) {
          stopped = false
          report('Extension service cleanup', false, String(error))
        }
      }
    }
    if (created && stopped) {
      try {
        const removed = await unlink(root)
        const exists = await existsFile(root)
        report('Temporary directory cleanup', removed && !exists, root)
      } catch (error) {
        report('Temporary directory cleanup', false, String(error))
      }
    }
    if (configured && stopped) Object.assign(extensionState, previousState)
  }
}
