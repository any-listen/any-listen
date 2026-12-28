import { createWorkers } from './worker'

export const initWorkers = async () => {
  const n = performance.now()
  await createWorkers()
  console.log('Workers initialization time:', performance.now() - n)
}

export { workers } from './worker'
