import { exposeWorker } from '../utils/worker'
import * as common from './common'
// import * as common from './common'
import * as list from './list'
import * as music from './music'
import { setLogger } from './shared/logger'
import { setGetSettings } from './shared/settings'
import * as tools from './tools'
import * as watchDir from './watchDir'

console.log('hello main worker')

const remote = exposeWorker<ExposedWorkerMain>({ ...tools, ...common, ...music, ...list, ...watchDir }).remote
setLogger(remote.logger)
setGetSettings(remote.getSettings)
remote.inited()

export type workerMainTypes = typeof list & typeof tools & typeof common & typeof music & typeof watchDir

export interface ExposedWorkerMain {
  inited: () => void
  logger: AnyListen.Logger
  getSettings: <T extends keyof AnyListen.AppSetting>(key: T) => Promise<AnyListen.AppSetting[T]>
}
