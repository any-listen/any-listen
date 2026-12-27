const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { stripTypeScriptTypes } = require('node:module')
const test = require('node:test')
const vm = require('node:vm')

const loadUseSearch = async () => {
  let stateIndex = 0
  let refIndex = 0
  const states = []
  const refs = []
  const react = {
    useState(initial) {
      const index = stateIndex++
      if (!(index in states)) states[index] = initial
      return [
        states[index],
        (value) => {
          states[index] = typeof value === 'function' ? value(states[index]) : value
        },
      ]
    },
    useRef(initial) {
      const index = refIndex++
      if (!(index in refs)) refs[index] = { current: initial }
      return refs[index]
    },
    useCallback: (fn) => fn,
    useEffect() {},
  }
  const event = { register: () => () => {}, on: () => () => {} }
  const mocks = {
    react,
    '@/app/hooks': { useReady: () => true },
    '@/viewModules/command/actions': {
      executeCommand() {},
      getLastUsedCommands: async () => [],
      setLastUsedCommand: async () => {},
    },
    '@/viewModules/command/event': { commandEvent: event },
    '@/viewModules/command/reactive': { useCommands: () => [] },
    '@/viewModules/page/store/commit': { setSearchInputActive() {}, setSearchInputRect() {} },
    '@/viewModules/page/store/event': { pageEvent: event },
    '@/viewModules/resource/reactive': { useOnlineResourceAvailable: () => true },
    '@/viewModules/resource/search/tip': { tipSearch: async () => [] },
    '@/worker': { workers: { main: { searchCommand: async () => [] } } },
  }
  const context = vm.createContext({
    console,
    setTimeout: () => 0,
    clearTimeout() {},
  })
  const modules = new Map()
  const load = (filename) => {
    if (!modules.has(filename)) {
      const source = stripTypeScriptTypes(fs.readFileSync(filename, 'utf8'), { mode: 'transform' })
      modules.set(filename, new vm.SourceTextModule(source, { context, identifier: filename }))
    }
    return modules.get(filename)
  }
  const entry = load(path.join(__dirname, 'useSearch.ts'))
  await entry.link((specifier) => {
    const exports = mocks[specifier]
    if (!exports) throw new Error(`Unexpected import: ${specifier}`)
    return new vm.SyntheticModule(
      Object.keys(exports),
      function () {
        for (const [name, value] of Object.entries(exports)) this.setExport(name, value)
      },
      { context }
    )
  })
  await entry.evaluate()
  return {
    render(onSearchSubmit) {
      stateIndex = 0
      refIndex = 0
      return entry.namespace.useSearch(onSearchSubmit)
    },
    getText: () => states[0],
  }
}

test('updates the search text to the selected online suggestion', async () => {
  const submitted = []
  const harness = await loadUseSearch()
  const search = harness.render((keyword) => submitted.push(keyword))

  search.handleInput('sec')
  assert.equal(harness.getText(), 'sec')

  search.handleListSelect(0, 'Secret')

  assert.equal(harness.getText(), 'Secret')
  assert.deepEqual(submitted, ['Secret'])
})
