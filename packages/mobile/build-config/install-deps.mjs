import { execSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const modulesDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'modules')
const modules = ['react-native-music-metadata', 'react-native-player', 'react-native-quickjs']
// 该模块是否为空作为 submodule 是否已初始化的判断依据
const sentinelModule = 'react-native-music-metadata'

const isEmptyDir = (dir) => {
  if (!existsSync(dir)) return true
  return readdirSync(dir).filter((name) => name !== '.git').length === 0
}

const run = (command, cwd) => {
  try {
    execSync(command, { cwd, stdio: 'inherit' })
  } catch (err) {
    process.exit(typeof err.status === 'number' ? err.status : 1)
  }
}

if (isEmptyDir(join(modulesDir, sentinelModule))) {
  console.info(`[install:deps] modules/${sentinelModule} is empty, skip install dependencies`)
  process.exit(0)
}

for (const name of modules) {
  const cwd = join(modulesDir, name)
  if (isEmptyDir(cwd)) {
    console.info(`[install:deps] modules/${name} is empty, skip`)
    continue
  }
  console.info(`[install:deps] install dependencies for modules/${name}`)
  run('yarn install --immutable', cwd)
  run('yarn prepare', cwd)
}

console.info('[install:deps] done')
