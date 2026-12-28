import { runScript } from './bundler/entry'

runScript({ mode: 'development', target: 'mobile', start: async () => import('./bundler/runner-mobile') })
