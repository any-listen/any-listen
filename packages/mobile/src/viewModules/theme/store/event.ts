import _Event, { type EventType } from '@/shared/lib/Event'

import type { InitState } from './state'

class Event extends _Event {
  emitEvent<K extends keyof EventMethods>(eventName: K, ...args: unknown[]) {
    this.emit(eventName, ...args)
  }

  updated(info: InitState['currentTheme']) {
    this.emitEvent('updated', info)
  }
}

type EventMethods = Omit<Event, keyof _Event | 'emitEvent'>

export const themeEvent = new Event() as EventType<Event>
