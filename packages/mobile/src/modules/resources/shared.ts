import { extensionService } from '@/modules/extension'

import { extensionEvent } from '../extension'

export const initService = async () => {
  resourceState.resources = (await extensionService.getResourceList()).resources
  extensionEvent.on('extensionEvent', (event) => {
    if (event.action != 'resourceUpdated') return
    resourceState.resources = event.data.resources
  })
}

export const services = {
  get extensionService() {
    return extensionService
  },
}

export const resourceState: {
  resources: Partial<
    Record<
      AnyListen.Extension.ResourceAction,
      Array<{
        id: string
        name: string
        extensionId: string
      }>
    >
  >
} = {
  resources: {},
}
