const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { stripTypeScriptTypes } = require('node:module')
const test = require('node:test')
const vm = require('node:vm')

const extension = (id) => ({ id, name: id, version: '1', main: 'main.js' })
const setting = (id) => ({ id, enabled: false, installedTimestamp: 1, updatedTimestamp: 2, removed: false })

const createService = async (manifests, options = {}) => {
  const state = {
    extensionDir: '/extensions',
    dataDir: '/data',
    tempDir: '/temp',
    configFilePath: '/config/settings.json',
    extensions: [],
    locale: 'en-us',
  }
  const originalSettings = JSON.stringify(Object.keys(manifests).map(setting))
  let savedSettings = originalSettings
  let activeReads = 0
  let maxReads = 0
  let filesystemCalls = 0
  const ioError = new Error('simulated I/O failure')
  const fileSystem = {
    joinPath: (...parts) => parts.join('/').replace(/\/+/g, '/'),
    mkdir: async () => {},
    existsFile: async () => false,
    readDir: async (directory) => {
      filesystemCalls++
      if (directory === options.failDirectory) throw ioError
      if (directory === '/config') return [{ name: 'settings.json' }]
      if (directory === '/extensions') {
        return Object.keys(manifests).map((id) => ({ name: id, path: `/extensions/${id}`, isDirectory: true }))
      }
      if (directory.endsWith('/i18n')) return [{ name: 'en-us.json' }]
      return options.i18n ? [{ name: 'i18n' }] : []
    },
    readFile: async (file) => {
      filesystemCalls++
      if (file === options.failFile) throw ioError
      if (file === '/config/settings.json') return savedSettings
      if (file.endsWith('/i18n/en-us.json')) return '{}'
      const id = file.split('/')[2]
      activeReads++
      maxReads = Math.max(maxReads, activeReads)
      await new Promise((resolve) => setTimeout(resolve, 2))
      activeReads--
      return manifests[id]
    },
    stat: async (file) => {
      filesystemCalls++
      if (file === options.failFile) throw ioError
      return { isFile: true, canRead: true }
    },
    writeFile: async (_file, contents) => {
      savedSettings = contents
    },
    moveFile: async () => true,
    unlink: async () => true,
  }
  const event = new Proxy({}, { get: () => () => {} })
  const mocks = {
    '@any-listen/common/constants': { EXTENSION: { mainifestName: 'manifest.json' } },
    '@any-listen/common/common': { compareVersions: () => 0 },
    '@/shared/nativeModules/fileSystem': fileSystem,
    './event': { extensionEvent: event },
    '../event': { extensionEvent: event },
    './state': { extensionState: state },
    '../state': { extensionState: state },
    '../vm': { createVmConetxt() {}, destroyContext() {}, runExtension() {}, setupVmContext() {} },
    './configStore': { getConfig() {}, saveConfig() {}, unloadConfig() {} },
  }
  const context = vm.createContext({ console, setTimeout })
  const modules = new Map()
  const load = (filename) => {
    if (!modules.has(filename)) {
      const source = stripTypeScriptTypes(fs.readFileSync(filename, 'utf8'), { mode: 'transform' })
      modules.set(filename, new vm.SourceTextModule(source, { context, identifier: filename }))
    }
    return modules.get(filename)
  }
  const entry = load(path.join(__dirname, 'manage.ts'))
  await entry.link((specifier, parent) => {
    if (mocks[specifier]) {
      const exports = mocks[specifier]
      return new vm.SyntheticModule(
        Object.keys(exports),
        function () {
          for (const [name, value] of Object.entries(exports)) this.setExport(name, value)
        },
        { context }
      )
    }
    const resolved = path.resolve(path.dirname(parent.identifier), specifier)
    return load(fs.existsSync(`${resolved}.ts`) ? `${resolved}.ts` : path.join(resolved, 'index.ts'))
  })
  await entry.evaluate()
  return {
    manage: entry.namespace,
    state,
    originalSettings,
    getSavedSettings: () => savedSettings,
    getMaxReads: () => maxReads,
    getFilesystemCalls: () => filesystemCalls,
    ioError,
  }
}

test('scans extensions sequentially and retains settings', async () => {
  const manifests = Object.fromEntries(
    Array.from({ length: 12 }, (_, index) => {
      const id = `extension${index}`
      return [id, JSON.stringify(extension(id))]
    })
  )
  const service = await createService(manifests)
  await service.manage.loadLocalExtensions()
  assert.equal(service.getMaxReads(), 1)
  assert.equal(service.state.extensions.length, 12)
  assert.ok(service.state.extensions.every((item) => item.enabled === false && item.installedTimestamp === 1))
})

for (const options of [
  { failFile: '/config/settings.json' },
  { failFile: '/extensions/one/manifest.json' },
  { failFile: '/extensions/one/main.js' },
  { i18n: true, failFile: '/extensions/one/i18n/en-us.json' },
  { failDirectory: '/config' },
]) {
  test(`preserves settings on I/O failure: ${JSON.stringify(options)}`, async () => {
    const service = await createService({ one: JSON.stringify(extension('one')) }, options)
    await assert.rejects(service.manage.loadLocalExtensions(), (error) => error === service.ioError)
    assert.equal(service.getSavedSettings(), service.originalSettings)
    assert.equal(service.state.extensions.length, 0)
  })
}

test('preserves existing state and settings when a later extension fails', async () => {
  const service = await createService(
    { one: JSON.stringify(extension('one')), two: JSON.stringify(extension('two')) },
    { failFile: '/extensions/two/manifest.json' }
  )
  const previous = { id: 'previous' }
  service.state.extensions = [previous]
  await assert.rejects(service.manage.loadLocalExtensions(), (error) => error === service.ioError)
  assert.equal(service.getSavedSettings(), service.originalSettings)
  assert.equal(service.state.extensions.length, 1)
  assert.equal(service.state.extensions[0], previous)
})

test('skips malformed manifests and invalid paths without treating I/O errors as malformed', async () => {
  const service = await createService({
    malformed: '{',
    invalidPath: JSON.stringify({ ...extension('invalidPath'), main: '../main.js' }),
    valid: JSON.stringify(extension('valid')),
  })
  await service.manage.loadLocalExtensions()
  assert.deepEqual(
    Array.from(service.state.extensions, (item) => item.id),
    ['valid']
  )
})

test('rejects directory imports before accessing the filesystem', async () => {
  const service = await createService({})
  await assert.rejects(
    service.manage.downloadAndParseExtension('/external/extension'),
    /symbolic links cannot be safely detected/
  )
  assert.equal(service.getFilesystemCalls(), 0)
})
