import { runScript } from './bundler/entry'

runScript({ mode: 'production', target: 'mobile', start: async () => import('./bundler/runner-mobile-preload') })
