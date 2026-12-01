import './api'

declare global {
  var setTimeout: <TArgs extends unknown[]>(callback: (...args: TArgs) => void, ms?: number, ...args: TArgs) => string
  var clearTimeout: (timeoutId: string) => void
  var setInterval: <TArgs extends unknown[]>(callback: (...args: TArgs) => void, ms?: number, ...args: TArgs) => string
  var clearInterval: (intervalId: string) => void

  var require: (moduleName: 'any-listen') => AnyListen_API.API
}

export {}
