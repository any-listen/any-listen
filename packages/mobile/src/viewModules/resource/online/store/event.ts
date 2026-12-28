import WebEvent, { type EventType } from '@/shared/lib/Event'

class Event extends WebEvent {
  emitEvent<K extends keyof EventMethods>(eventName: K, ...args: unknown[]) {
    this.emit(eventName, ...args)
  }

  updated() {
    this.emitEvent('updated')
  }
}

type EventMethods = Omit<Event, keyof WebEvent | 'emitEvent'>

export const onlineEvent = new Event() as EventType<Event>
