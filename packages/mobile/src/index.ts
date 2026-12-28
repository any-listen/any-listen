import '@any-listen/react-native-player'
import '@/app/state'
import { initAppEnv, sendInitedEvent } from '@/app'
import { showSimpleModal } from '@/components/apis/dialog'

import { initI18n } from './i18n'
import App from './Main'
import { initDBService, initModules } from './modules'
import { exitApp } from './shared/tools'
import { initViewModules } from './viewModules'
import { initWorkers } from './worker'

// 初始化应用
const init = async () => {
  console.log('init')
  await Promise.all([
    initAppEnv().then(async () => {
      await initI18n()
      await initDBService()
    }),
    initWorkers(),
  ])
  await initModules()
  await initViewModules()
  sendInitedEvent()

  console.log('app inited')
}

void init().catch(async (err: Error) => {
  console.error('Failed to initialize app:', err)
  await showSimpleModal(err.message, {
    title: 'App Initialization Failed',
  }).finally(() => {
    exitApp()
  })
  throw err
})

export default App
