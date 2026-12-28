import { Worker } from '@ammarahmed/react-native-workers'
import { createMessage2Call, createProxyCallback } from 'message2call'

type MainTypes = WarpPromiseRecord<AnyListen.WorkerMainTypes>
export declare type WorkerMainTypes = [MainTypes]

export const createMainWorker = async () => {
  const worker = new Worker('../main/main.worker', {
    name: 'main-worker',
    nativeModules: true,
  })
  return new Promise<WorkerMainTypes>((resolve) => {
    const msg2call = createMessage2Call<MainTypes>({
      exposeObj: {
        inited() {
          resolve([msg2call.remote])
        },
      },
      isSendErrorStack: true,
      timeout: 0,
      sendMessage(message) {
        worker.postMessage(message)
      },
    })
    worker.onmessage = (event: { data: unknown }) => {
      msg2call.message(event.data)
    }
    worker.onerror = (event: unknown) => {
      console.error('Worker error:', event)
    }
  })
}

// export const createWorker = <T>(url: string): Comlink.Remote<T> => {
//   // @ts-expect-error
//   const worker: Worker = new Worker(new URL(url, import.meta.url))
//   return Comlink.wrap<T>(worker)
//   // worker.addEventListener('message', (event: MessageEvent) => {

//   // })
// }

// export const createDownloadWorker = (): AnyListen.WorkerDownloadTypes => {
//   const worker: Worker = new Worker(new URL('../download/download.worker', import.meta.url), {
//     type: 'module',
//   })
//   const msg2call = createMessage2Call<AnyListen.WorkerDownloadTypes>({
//     funcsObj: {},
//     sendMessage(message) {
//       worker.postMessage(message)
//     },
//     isSendErrorStack: true,
//     timeout: 0,
//   })
//   worker.onmessage = (event) => {
//     msg2call.message(event.data)
//   }
//   return msg2call.remote
// }

export { createProxyCallback as proxyCallback }
