const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')
const babel = require('@babel/core')

function createBridge() {
  const callbacks = new Set()
  const options = []
  const native = {
    createWatchDir: async (dir, config) => {
      options.push({ dir, config })
      return String(options.length)
    },
    startWatchDir: async (taskId) => {
      emit({ taskId, type: 'add', path: '/first.mp3', mtimeMs: 42, size: 12 })
      emit({ taskId, type: 'ready' })
    },
    closeWatchDir: async () => {},
  }
  const emit = (event) => callbacks.forEach((callback) => callback(event))
  const emitter = {
    addListener: (name, callback) => {
      assert.equal(name, 'fileSystemWatcher')
      callbacks.add(callback)
      return { remove: () => callbacks.delete(callback) }
    },
  }
  const source = fs.readFileSync(path.join(__dirname, '../index.ts'), 'utf8')
  const code = babel.transformSync(source, { filename: 'index.ts', presets: ['module:@react-native/babel-preset'] }).code
  const exports = {}
  vm.runInNewContext(code, {
    exports,
    require: (name) =>
      name === 'react-native'
        ? { DeviceEventEmitter: emitter }
        : name === './NativeFileSystemWatcher'
          ? { __esModule: true, default: native }
          : require(name),
  })
  return { bridge: exports, emit, native, options, callbacks }
}

test('create does not start, and initial file events precede ready', async () => {
  const { bridge, options, callbacks } = createBridge()
  const events = []
  const id = await bridge.createWatchDir(
    '/music',
    (...args) => events.push(args),
    () => events.push('ready'),
    () => {}
  )
  assert.deepEqual(events, [])
  assert.equal(callbacks.size, 1)
  assert.equal(options[0].config.depth, -1)
  await bridge.startWatchDir(id)
  assert.deepEqual(events, [['add', '/first.mp3', 42, 12], 'ready'])
})

test('events are isolated by task and close removes its listener', async () => {
  const { bridge, emit, callbacks } = createBridge()
  const events = []
  const first = await bridge.createWatchDir(
    '/one',
    (...args) => events.push(['one', ...args]),
    () => {},
    () => {}
  )
  const second = await bridge.createWatchDir(
    '/two',
    (...args) => events.push(['two', ...args]),
    () => {},
    (message) => events.push(message)
  )
  emit({ taskId: second, type: 'change', path: '/two/a' })
  emit({ taskId: second, type: 'error', message: 'denied' })
  await bridge.closeWatchDir(first)
  emit({ taskId: first, type: 'unlink', path: '/one/a' })
  assert.deepEqual(events, [['two', 'change', '/two/a', undefined, undefined], 'denied'])
  assert.equal(callbacks.size, 1)
  await bridge.closeWatchDir(second)
  assert.equal(callbacks.size, 0)
})

test('polling defaults atomic off and close cleans up on rejection', async () => {
  const { bridge, native, options, callbacks } = createBridge()
  const id = await bridge.createWatchDir(
    '/music',
    () => {},
    () => {},
    () => {},
    { polling: true, depth: 0, filter: ['mp3'] }
  )
  assert.equal(options[0].config.atomic, 0)
  assert.equal(options[0].config.depth, 0)
  assert.equal(options[0].config.pollingInterval, 100)
  assert.equal('pollingBinaryInterval' in options[0].config, false)
  native.closeWatchDir = async () => {
    throw new Error('close failed')
  }
  await assert.rejects(bridge.closeWatchDir(id), /close failed/)
  assert.equal(callbacks.size, 0)
})

test('document trees use a slower default polling interval', async () => {
  const { bridge, options } = createBridge()
  await bridge.createWatchDir(
    'content://provider/tree/root',
    () => {},
    () => {},
    () => {}
  )
  await bridge.createWatchDir(
    'content://provider/tree/root',
    () => {},
    () => {},
    () => {},
    { pollingInterval: 500 }
  )
  assert.equal(options[0].config.pollingInterval, 2000)
  assert.equal(options[1].config.pollingInterval, 500)
})
