const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')
const babel = require('@babel/core')

const hash = (algorithm, value) => crypto.createHash(algorithm).update(value).digest('hex')

function createProxy() {
  const files = new Map()
  const native = { init: async () => 'http://127.0.0.1:19500' }
  const source = fs.readFileSync(path.join(__dirname, '../index.ts'), 'utf8')
  const code = babel.transformSync(source, {
    filename: 'index.ts',
    configFile: false,
    babelrc: false,
    presets: ['module:@react-native/babel-preset'],
  }).code
  const exports = {}
  const modules = {
    '@any-listen/common/constants': { PROXY_SERVER_PATH: '/p_static' },
    '@any-listen/common/proxyServer': {
      allowedProxyExtensions: ['.jpg', '.png'],
      excludedProxyRequestHeaders: [],
      excludedProxyResponseHeaders: [],
    },
    '@/shared/nativeModules/fileSystem': {
      extname: (name) => (name.lastIndexOf('.') > 0 ? name.substring(name.lastIndexOf('.')).toLowerCase() : ''),
      joinPath: (...parts) => parts.join('/').replace(/\/+/g, '/'),
      writeFile: async (name, data, encoding) => files.set(name, Buffer.from(data, encoding === 'utf-8' ? 'utf8' : encoding)),
    },
    '@/shared/nativeModules/utils/crypto': {
      md5: async (data, encoding) => hash('md5', Buffer.from(data, encoding === 'utf-8' ? 'utf8' : encoding)),
      sha256: async (data) => hash('sha256', data),
    },
    './NativeProxyServer': { __esModule: true, default: native },
  }
  vm.runInNewContext(code, { exports, require: (name) => modules[name] ?? require(name) })
  return { proxy: exports, files }
}

test('writes Node-compatible deterministic names for utf-8 and base64 bytes', async () => {
  const { proxy, files } = createProxy()
  await proxy.initProxyServer('/app/cache')
  const data = Buffer.from('封面 data', 'utf8')
  const fileName = 'https://example.test/cover.JPG'
  const source = hash('md5', data) + fileName
  const name = hash('sha256', source) + path.extname(source).toLowerCase()
  const url = `http://127.0.0.1:19500/p_static/${name}`
  assert.equal(await proxy.writeProxyCache(fileName, data.toString('base64')), url)
  assert.deepEqual(files.get(`/app/cache/proxy/${name}`), data)
  assert.equal(await proxy.writeProxyCache(fileName, data.toString('utf8'), 'utf-8'), url)
  assert.deepEqual(files.get(`/app/cache/proxy/${name}`), data)
})

test('rejects invalid names and calls before initialization', async () => {
  const { proxy, files } = createProxy()
  await assert.rejects(proxy.writeProxyCache('cover.png', ''), /not initialized/)
  await proxy.initProxyServer('/app/cache')
  await assert.rejects(proxy.writeProxyCache('cover.exe', ''), /Not allowed file type/)
  await assert.rejects(proxy.writeProxyCache('x'.repeat(2048), ''), /URL too long/)
  assert.equal(files.size, 0)
})

test('uses the final path component for extension validation', async () => {
  const { proxy, files } = createProxy()
  await proxy.initProxyServer('/app/cache')
  const fileName = 'folder.with.dot/cover'
  const source = hash('md5', Buffer.from('abc')) + fileName
  const name = hash('sha256', source)
  assert.equal(await proxy.writeProxyCache(fileName, 'abc', 'utf-8'), `http://127.0.0.1:19500/p_static/${name}`)
  assert.deepEqual(files.get(`/app/cache/proxy/${name}`), Buffer.from('abc'))
})
