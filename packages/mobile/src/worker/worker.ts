import { type WorkerMainTypes, createMainWorker } from './utils'

let mainWorker: WorkerMainTypes[0]
// let downloadWorker: AnyListen.WorkerDownloadTypes

export const workers = {
  get main() {
    return mainWorker
  },
  // get download() {
  //   return downloadWorker
  // },
}

export const createWorkers = async () => {
  ;[mainWorker] = await createMainWorker()
  // downloadWorker = createDownloadWorker()
}
