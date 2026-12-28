import { AppRegistry, Text } from 'react-native'

import { name as appName } from '../../../app.json'
import { runFileSystemChecks } from './fileSystemTest'
import type { RunIndependently, TestCheck } from './testTypes'

const check: TestCheck = async (module, name, operation) => {
  try {
    const result = await operation()
    console.log(`[Filesystem device test] PASS ${module}.${name}: ${JSON.stringify(result)}`)
    return result
  } catch (error) {
    console.error(`[Filesystem device test] FAIL ${module}.${name}: ${String(error)}`)
    throw error
  }
}

const runIndependently: RunIndependently = async (module, name, operation) => {
  try {
    await check(module, name, operation)
  } catch {
    // The failed check is already reported.
  }
}

void runFileSystemChecks(check, runIndependently)
  .then(() => console.log('[Filesystem device test] COMPLETE'))
  .catch((error: unknown) => console.error(`[Filesystem device test] STOPPED: ${String(error)}`))

const App = () => <Text>Filesystem device test</Text>

AppRegistry.registerComponent(appName, () => App)
