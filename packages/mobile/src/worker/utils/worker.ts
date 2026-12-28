import { createMessage2Call, type ReadObj } from 'message2call'

declare const self: {
  postMessage: (data: unknown) => void
  onmessage: ((event: { data: unknown }) => void) | null
}

export const exposeWorker = <T extends Record<string, any>>(obj: ReadObj) => {
  const message2call = createMessage2Call<T>({
    exposeObj: obj,
    isSendErrorStack: true,
    timeout: 0,
    sendMessage(data) {
      self.postMessage(data)
    },
  })
  self.onmessage = (event) => {
    message2call.message(event.data)
  }

  return message2call
}
